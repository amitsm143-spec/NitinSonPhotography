import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { SiteSettings, SiteSettingsDocument } from "./schemas/site-settings.schema";
import { decryptSecret, encryptSecret } from "../../common/utils/crypto";
import { imageView } from "../media/media.view";
import type { SmtpConfig } from "../mail/mail.service";

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(SiteSettings.name)
    private readonly model: Model<SiteSettingsDocument>,
    private readonly config: ConfigService,
  ) {}

  private defaults(): Partial<SiteSettings> {
    return {
      key: "site",
      studioName: "Nitin Sonawane Photography",
      tagline:
        "Photojournalism, documentary essays and the archive of Dr. Nitin Sonawane.",
      contactEmail: "hello@nitinsonawanephotography.com",
      phone: "+91 90000 00000",
      whatsapp: "919000000000",
      whatsappEnabled: false,
      city: "Pune, Maharashtra, India",
      imageProtection: true,
      logoAsset: null,
      logoAlt: "",
      slider: [],
      socials: {
        instagram: "https://www.instagram.com/",
        linkedin: "https://www.linkedin.com/",
      },
      smtp: {
        host: "",
        port: 587,
        secure: false,
        user: "",
        encryptedPass: "",
        fromEmail: "",
        fromName: "Nitin Sonawane Photography",
      },
      seoTitle: "Nitin Sonawane Photography — Photojournalism & Documentary Archive",
      seoDescription:
        "Thirty-five years of photojournalism: social causes, rural and urban life, documentary essays, exhibitions and the newspaper archive of Dr. Nitin Sonawane.",
    };
  }

  async getOrCreate(): Promise<SiteSettingsDocument> {
    const existing = await this.model.findOne({ key: "site" }).exec();
    if (existing) return existing;
    return this.model.create(this.defaults());
  }

  /** Settings with the logo and slider media resolved for API output. */
  private async populated(): Promise<SiteSettingsDocument> {
    const existing = await this.model
      .findOne({ key: "site" })
      .populate("logoAsset")
      .populate("slider.asset")
      .exec();
    if (existing) return existing;
    const created = await this.model.create(this.defaults());
    return (await this.model
      .findById(created._id)
      .populate("logoAsset")
      .populate("slider.asset")
      .exec()) as SiteSettingsDocument;
  }

  private logoView(settings: SiteSettingsDocument) {
    return imageView(settings.logoAsset, "full");
  }

  private sliderView(settings: SiteSettingsDocument) {
    return (settings.slider ?? [])
      .map((slide: any) => {
        const image = imageView(slide.asset, "full");
        if (!image) return null;
        const id = String(slide.asset?._id ?? slide.asset ?? "");
        return { id, caption: slide.caption ?? "", image };
      })
      .filter(Boolean);
  }

  async publicView() {
    const settings = await this.populated();
    return {
      studioName: settings.studioName,
      tagline: settings.tagline,
      contactEmail: settings.contactEmail,
      phone: settings.phone,
      whatsapp: settings.whatsapp,
      whatsappEnabled: settings.whatsappEnabled,
      city: settings.city,
      imageProtection: settings.imageProtection,
      logo: this.logoView(settings),
      logoAlt: settings.logoAlt ?? "",
      slider: this.sliderView(settings),
      socials: settings.socials ?? {},
      seoTitle: settings.seoTitle,
      seoDescription: settings.seoDescription,
      ogImage: settings.ogImage,
    };
  }

  async adminView() {
    const settings = await this.populated();
    const smtp = settings.smtp ?? ({} as any);
    return {
      studioName: settings.studioName,
      tagline: settings.tagline,
      contactEmail: settings.contactEmail,
      phone: settings.phone,
      whatsapp: settings.whatsapp,
      whatsappEnabled: settings.whatsappEnabled,
      city: settings.city,
      imageProtection: settings.imageProtection,
      logo: this.logoView(settings),
      logoAlt: settings.logoAlt ?? "",
      slider: this.sliderView(settings),
      socials: settings.socials ?? {},
      seoTitle: settings.seoTitle,
      seoDescription: settings.seoDescription,
      ogImage: settings.ogImage,
      smtp: {
        host: smtp.host ?? "",
        port: smtp.port ?? 587,
        secure: smtp.secure ?? false,
        user: smtp.user ?? "",
        fromEmail: smtp.fromEmail ?? "",
        fromName: smtp.fromName ?? "",
        passwordSet: Boolean(smtp.encryptedPass),
      },
      envSmtpAvailable: Boolean(process.env.SMTP_HOST),
      updatedAt: (settings as any).updatedAt,
    };
  }

  async update(input: Record<string, any>) {
    const settings = await this.getOrCreate();
    const allowed = [
      "studioName", "tagline", "contactEmail", "phone", "whatsapp",
      "whatsappEnabled", "city", "imageProtection", "logoAlt", "seoTitle",
      "seoDescription", "ogImage",
    ] as const;
    for (const key of allowed) {
      if (input[key] !== undefined) (settings as any)[key] = input[key];
    }
    if (input.logoAsset !== undefined) {
      settings.logoAsset = input.logoAsset
        ? new Types.ObjectId(input.logoAsset)
        : null;
    }
    if (Array.isArray(input.slider)) {
      settings.slider = input.slider
        .filter((slide: any) => slide && typeof slide === "object")
        .map((slide: any) => ({
          asset: slide.asset ? new Types.ObjectId(slide.asset) : null,
          caption: String(slide.caption ?? "").slice(0, 200),
        }))
        .filter((slide: any) => slide.asset);
      settings.markModified("slider");
    }
    if (input.socials && typeof input.socials === "object") {
      settings.socials = { ...(settings.socials ?? {}), ...input.socials };
      settings.markModified("socials");
    }
    if (input.smtp && typeof input.smtp === "object") {
      const smtp: any = { ...(settings.smtp ?? {}) };
      for (const key of ["host", "port", "secure", "user", "fromEmail", "fromName"]) {
        if (input.smtp[key] !== undefined) smtp[key] = input.smtp[key];
      }
      if (typeof input.smtp.password === "string" && input.smtp.password.length > 0) {
        smtp.encryptedPass = encryptSecret(input.smtp.password);
      }
      if (input.smtp.clearPassword === true) smtp.encryptedPass = "";
      settings.smtp = smtp;
      settings.markModified("smtp");
    }
    await settings.save();
    return this.adminView();
  }

  async resolveSmtp(): Promise<{ config: SmtpConfig; source: "settings" | "env" | "none" }> {
    const settings = await this.getOrCreate();
    const smtp = settings.smtp ?? ({} as any);
    if (smtp.host) {
      return {
        source: "settings",
        config: {
          host: smtp.host,
          port: Number(smtp.port ?? 587),
          secure: Boolean(smtp.secure),
          user: smtp.user || undefined,
          pass: smtp.encryptedPass ? decryptSecret(smtp.encryptedPass) : undefined,
          fromEmail: smtp.fromEmail || smtp.user || "no-reply@localhost",
          fromName: smtp.fromName || settings.studioName,
        },
      };
    }
    if (process.env.SMTP_HOST) {
      return {
        source: "env",
        config: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT ?? 587),
          secure: process.env.SMTP_SECURE === "true",
          user: process.env.SMTP_USER || undefined,
          pass: process.env.SMTP_PASS || undefined,
          fromEmail:
            process.env.SMTP_FROM_EMAIL ||
            process.env.SMTP_USER ||
            "no-reply@localhost",
          fromName: process.env.SMTP_FROM_NAME || settings.studioName,
        },
      };
    }
    return {
      source: "none",
      config: {
        host: "",
        port: 587,
        secure: false,
        fromEmail: "no-reply@localhost",
        fromName: settings.studioName,
      },
    };
  }
}
