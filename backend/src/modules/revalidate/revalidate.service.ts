import { Injectable, Logger } from "@nestjs/common";

/**
 * Fire-and-forget bridge to the Next.js ISR revalidation webhook.
 * A failed revalidation must never fail an admin write.
 */
@Injectable()
export class RevalidateService {
  private readonly logger = new Logger("Revalidate");

  async tags(tags: string[]): Promise<void> {
    const url = process.env.REVALIDATE_URL;
    const secret = process.env.REVALIDATE_SECRET;
    if (!url || !secret) return;
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-revalidate-secret": secret,
        },
        body: JSON.stringify({ tags: [...new Set(tags)] }),
      });
      if (!response.ok) {
        this.logger.warn(`Revalidation failed (${response.status}) for ${tags.join(", ")}`);
      }
    } catch (error) {
      this.logger.warn(`Revalidation unreachable: ${(error as Error).message}`);
    }
  }

  /** Convenience: revalidate the common public surfaces after an archive write. */
  async site(extra: string[] = []): Promise<void> {
    await this.tags([
      "home",
      "photos",
      "categories",
      "videos",
      "bts",
      "bio",
      "settings",
      ...extra,
    ]);
  }
}
