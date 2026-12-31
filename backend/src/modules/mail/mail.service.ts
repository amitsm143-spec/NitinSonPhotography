import { Injectable, Logger } from "@nestjs/common";
import nodemailer, { Transporter } from "nodemailer";

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  pass?: string;
  fromEmail: string;
  fromName: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger("Mail");

  private transporter(config: SmtpConfig): Transporter {
    return nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: config.user ? { user: config.user, pass: config.pass } : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }

  render(template: string, variables: Record<string, string>): string {
    return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_match, key: string) =>
      variables[key] ?? "",
    );
  }

  async send(
    config: SmtpConfig,
    message: { to: string; subject: string; html: string; replyTo?: string },
  ): Promise<void> {
    if (!config.host) {
      throw new Error("SMTP is not configured");
    }
    const transporter = this.transporter(config);
    await transporter.sendMail({
      from: `"${config.fromName}" <${config.fromEmail}>`,
      to: message.to,
      subject: message.subject,
      html: message.html,
      replyTo: message.replyTo,
    });
    this.logger.log(`Email sent to ${message.to}`);
  }

  async verify(config: SmtpConfig): Promise<void> {
    const transporter = this.transporter(config);
    await transporter.verify();
  }

  /** Development fallback: log the message instead of failing the request. */
  logOnly(message: { to: string; subject: string }): void {
    this.logger.warn(`SMTP not configured — auto-reply to ${message.to} ("${message.subject}") was not sent`);
  }
}
