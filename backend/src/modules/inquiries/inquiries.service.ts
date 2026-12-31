import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Inquiry, InquiryDocument } from "./schemas/inquiry.schema";
import { CreateInquiryDto } from "./dto/create-inquiry.dto";
import { UpdateInquiryDto } from "./dto/update-inquiry.dto";
import { InquiryStatus } from "../../common/enums";
import { AutoRepliesService } from "../auto-replies/auto-replies.service";
import { SettingsService } from "../settings/settings.service";
import { MailService } from "../mail/mail.service";
import { getPagination, paginationMeta } from "../../common/utils/pagination";
import { sha256 } from "../../common/utils/crypto";
import { toCsv } from "../../common/utils/csv";

@Injectable()
export class InquiriesService {
  private readonly logger = new Logger("Inquiries");

  constructor(
    @InjectModel(Inquiry.name) private readonly model: Model<InquiryDocument>,
    private readonly autoReplies: AutoRepliesService,
    private readonly settings: SettingsService,
    private readonly mail: MailService,
  ) {}

  view(inquiry: any) {
    const plain = inquiry.toObject ? inquiry.toObject() : inquiry;
    return {
      id: String(plain._id),
      name: plain.name,
      organization: plain.organization ?? "",
      email: plain.email,
      phone: plain.phone ?? "",
      type: plain.type,
      timeline: plain.timeline ?? "",
      message: plain.message,
      status: plain.status,
      adminNotes: plain.adminNotes ?? "",
      source: plain.source ?? "",
      photoSlug: plain.photoSlug ?? "",
      autoReplyStatus: plain.autoReplyStatus ?? "",
      createdAt: plain.createdAt,
      updatedAt: plain.updatedAt,
    };
  }

  async create(dto: CreateInquiryDto, meta: { ip: string; userAgent: string }) {
    if (dto.website) {
      // Honeypot: silently accept so bots do not retry.
      return { ok: true, id: null };
    }
    const inquiry = await this.model.create({
      name: dto.name.trim(),
      organization: dto.organization?.trim() ?? "",
      email: dto.email.toLowerCase().trim(),
      phone: dto.phone?.trim() ?? "",
      type: dto.type ?? "Other",
      timeline: dto.timeline?.trim() ?? "",
      message: dto.message.trim(),
      status: InquiryStatus.New,
      source: dto.source ?? "website",
      photoSlug: dto.photoSlug ?? "",
      ipHash: sha256(`${meta.ip}:${process.env.SETTINGS_ENCRYPTION_KEY ?? ""}`),
      userAgent: (meta.userAgent ?? "").slice(0, 500),
    });

    await this.sendAutoReply(inquiry);
    return { ok: true, id: String(inquiry._id) };
  }

  private async sendAutoReply(inquiry: InquiryDocument) {
    try {
      const template = await this.autoReplies.findForType(inquiry.type);
      if (!template) {
        await this.model.updateOne(
          { _id: inquiry._id },
          { $set: { autoReplyStatus: "no-template" } },
        );
        return;
      }
      const settings = await this.settings.getOrCreate();
      const { config, source } = await this.settings.resolveSmtp();
      if (source === "none" || !config.host) {
        this.mail.logOnly({
          to: inquiry.email,
          subject: template.subject,
        });
        await this.model.updateOne(
          { _id: inquiry._id },
          { $set: { autoReplyStatus: "skipped-no-smtp" } },
        );
        return;
      }
      const variables = {
        clientName: inquiry.name,
        inquiryType: inquiry.type,
        date: new Intl.DateTimeFormat("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(new Date()),
        studioName: settings.studioName,
        message: inquiry.message,
      };
      await this.mail.send(config, {
        to: inquiry.email,
        subject: this.mail.render(template.subject, variables),
        html: this.mail.render(template.bodyHtml, variables),
        replyTo: settings.contactEmail || undefined,
      });
      await this.model.updateOne(
        { _id: inquiry._id },
        { $set: { autoReplyStatus: "sent" } },
      );
    } catch (error) {
      this.logger.warn(`Auto-reply failed: ${(error as Error).message}`);
      await this.model
        .updateOne(
          { _id: inquiry._id },
          { $set: { autoReplyStatus: "failed" } },
        )
        .catch(() => undefined);
    }
  }

  async listAdmin(query: Record<string, string | undefined>) {
    const { page, limit, skip } = getPagination(query.page, query.limit, 25, 100);
    const filter: Record<string, unknown> = {};
    if (query.status) filter.status = query.status;
    if (query.type) filter.type = query.type;
    if (query.q) {
      filter.$or = [
        { name: { $regex: query.q, $options: "i" } },
        { email: { $regex: query.q, $options: "i" } },
        { organization: { $regex: query.q, $options: "i" } },
        { message: { $regex: query.q, $options: "i" } },
      ];
    }
    const [items, total, counts] = await Promise.all([
      this.model.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean().exec(),
      this.model.countDocuments(filter).exec(),
      this.model
        .aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }])
        .exec(),
    ]);
    return {
      items: items.map((item) => this.view(item)),
      meta: paginationMeta(total, page, limit),
      counts: Object.fromEntries(counts.map((row) => [row._id, row.count])),
    };
  }

  async update(id: string, dto: UpdateInquiryDto) {
    const inquiry = await this.model.findById(id).exec();
    if (!inquiry) throw new NotFoundException("Inquiry not found");
    if (dto.status !== undefined) inquiry.status = dto.status;
    if (dto.adminNotes !== undefined) inquiry.adminNotes = dto.adminNotes;
    await inquiry.save();
    return this.view(inquiry);
  }

  async remove(id: string) {
    const inquiry = await this.model.findById(id).exec();
    if (!inquiry) throw new NotFoundException("Inquiry not found");
    await inquiry.deleteOne();
    return { ok: true };
  }

  async exportCsv(): Promise<string> {
    const items = await this.model.find().sort({ createdAt: -1 }).lean().exec();
    return toCsv(
      items.map((item: any) => ({
        received: item.createdAt?.toISOString?.() ?? "",
        name: item.name,
        organisation: item.organization,
        email: item.email,
        phone: item.phone,
        inquiryType: item.type,
        timeline: item.timeline,
        status: item.status,
        source: item.source,
        autoReply: item.autoReplyStatus,
        message: item.message,
        notes: item.adminNotes,
      })),
    );
  }
}
