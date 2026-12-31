import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { randomBytes } from "crypto";
import type { Request, Response } from "express";
import { UsersService } from "../users/users.service";
import { SettingsService } from "../settings/settings.service";
import { MailService } from "../mail/mail.service";
import { sha256 } from "../../common/utils/crypto";
import { UserRole } from "../../common/enums";

export const ACCESS_COOKIE = "ns_access";
export const REFRESH_COOKIE = "ns_refresh";

interface TokenPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
}

const isProd = () => process.env.NODE_ENV === "production";

@Injectable()
export class AuthService {
  private readonly logger = new Logger("Auth");

  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly settings: SettingsService,
    private readonly mail: MailService,
  ) {}

  private async issue(user: {
    _id: unknown;
    email: string;
    name: string;
    role: UserRole;
  }) {
    const payload: TokenPayload = {
      sub: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
    };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>("JWT_ACCESS_SECRET"),
      expiresIn: this.config.get<string>("JWT_ACCESS_TTL") ?? "20m",
    } as any);
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>("JWT_REFRESH_SECRET"),
      expiresIn: this.config.get<string>("JWT_REFRESH_TTL") ?? "7d",
    } as any);
    return { accessToken, refreshToken };
  }

  private setCookies(res: Response, tokens: { accessToken: string; refreshToken: string }) {
    const base = {
      httpOnly: true,
      secure: isProd(),
      sameSite: "lax" as const,
    };
    res.cookie(ACCESS_COOKIE, tokens.accessToken, {
      ...base,
      path: "/",
      maxAge: 1000 * 60 * 60 * 8,
    });
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
      ...base,
      path: "/api/auth",
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });
  }

  clearCookies(res: Response) {
    res.clearCookie(ACCESS_COOKIE, { path: "/" });
    res.clearCookie(REFRESH_COOKIE, { path: "/api/auth" });
  }

  async login(email: string, password: string, res: Response) {
    const user = await this.users.findByEmail(email, true);
    if (!user || !user.active) throw new UnauthorizedException("Invalid email or password");
    const valid = await this.users.verifyPassword(user, password);
    if (!valid) throw new UnauthorizedException("Invalid email or password");

    const tokens = await this.issue(user);
    this.setCookies(res, tokens);
    await this.users.touchLogin(String(user._id));
    return this.users.toSafe(user);
  }

  async refresh(req: Request, res: Response) {
    const token = (req as any).cookies?.[REFRESH_COOKIE] as string | undefined;
    if (!token) throw new UnauthorizedException("Session expired");
    let payload: TokenPayload;
    try {
      payload = await this.jwt.verifyAsync<TokenPayload>(token, {
        secret: this.config.get<string>("JWT_REFRESH_SECRET"),
      });
    } catch {
      throw new UnauthorizedException("Session expired");
    }
    const user = await this.users.findById(payload.sub);
    if (!user || !user.active) throw new UnauthorizedException("Session expired");
    const tokens = await this.issue(user);
    this.setCookies(res, tokens);
    return this.users.toSafe(user);
  }

  async me(userId: string) {
    const user = await this.users.requireById(userId);
    return this.users.toSafe(user);
  }

  private escapeHtml(value: string) {
    return value.replace(/[&<>"']/g, (character) => {
      switch (character) {
        case "&":
          return "&amp;";
        case "<":
          return "&lt;";
        case ">":
          return "&gt;";
        case '"':
          return "&quot;";
        default:
          return "&#39;";
      }
    });
  }

  /**
   * Email-based reset. Always responds with the same generic message so the
   * endpoint cannot be used to discover which email addresses have accounts.
   */
  async requestPasswordReset(email: string) {
    const generic = {
      ok: true,
      message:
        "If an administrator account exists for that email, a reset link has been sent.",
    };
    const user = await this.users.findByEmail(email);
    if (!user || !user.active) return generic;

    const token = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await this.users.setPasswordReset(String(user._id), sha256(token), expiresAt);

    const siteUrl = (
      this.config.get<string>("SITE_URL") ?? "http://localhost:3000"
    ).replace(/\/$/, "");
    const resetUrl = `${siteUrl}/admin/reset-password?token=${encodeURIComponent(token)}`;
    const { config } = await this.settings.resolveSmtp();

    if (!config.host) {
      this.logger.warn(
        `Password reset requested for ${user.email}, but SMTP is not configured.`,
      );
      if (!isProd()) {
        return {
          ...generic,
          message:
            "SMTP is not configured, so a development reset link is shown below.",
          devResetUrl: resetUrl,
        };
      }
      return generic;
    }

    const site = await this.settings.publicView();
    const studioName = this.escapeHtml(site.studioName);
    try {
      await this.mail.send(config, {
        to: user.email,
        subject: `Reset your studio password — ${site.studioName}`,
        html: `<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#1c1917;line-height:1.6">
          <p style="font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#a16207;margin:0 0 18px">${studioName}</p>
          <h1 style="font-size:28px;font-weight:400;margin:0 0 16px">Reset your studio password</h1>
          <p style="margin:0 0 16px">A password reset was requested for this email address. Choose a new password using the button below.</p>
          <p style="margin:26px 0"><a href="${resetUrl}" style="display:inline-block;background:#1c1917;color:#faf9f6;padding:13px 22px;text-decoration:none;font-size:12px;letter-spacing:0.16em;text-transform:uppercase">Choose a new password</a></p>
          <p style="margin:0 0 12px;font-size:13px;color:#78716c">This link expires in 60 minutes and can only be used once.</p>
          <p style="margin:0;font-size:13px;color:#78716c">If you did not request this, you can safely ignore this email. Your password will not change.</p>
        </div>`,
      });
    } catch (error) {
      this.logger.error(
        `Password reset email failed for ${user.email}: ${(error as Error).message}`,
      );
      if (!isProd()) {
        return {
          ...generic,
          message:
            "The email could not be sent, so a development reset link is shown below.",
          devResetUrl: resetUrl,
        };
      }
    }

    return generic;
  }

  async resetPassword(token: string, password: string) {
    const user = await this.users.resetPasswordWithToken(sha256(token), password);
    if (!user) {
      throw new BadRequestException(
        "This reset link is invalid or has expired. Request a new one.",
      );
    }
    return { ok: true, message: "Your password has been updated." };
  }
}
