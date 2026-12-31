import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

/**
 * Internal ISR webhook called by the NestJS API after archive writes.
 *
 * Deliberately mounted at /revalidate rather than /api/revalidate: /api/* is
 * reverse-proxied straight to NestJS by Next.js in development and by IIS in
 * production, so a webhook under /api would never reach this route.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { message: "Revalidation is not configured." },
      { status: 503 },
    );
  }

  const provided = request.headers.get("x-revalidate-secret");
  if (!provided || provided !== secret) {
    return NextResponse.json({ message: "Invalid revalidation secret." }, { status: 401 });
  }

  let payload: { tags?: unknown } | null = null;
  try {
    payload = (await request.json()) as { tags?: unknown };
  } catch {
    return NextResponse.json({ message: "Expected a JSON body." }, { status: 400 });
  }

  const tags = Array.isArray(payload?.tags)
    ? payload.tags.filter((tag): tag is string => typeof tag === "string" && tag.length > 0)
    : [];

  if (!tags.length) {
    return NextResponse.json({ message: "No cache tags supplied." }, { status: 400 });
  }

  for (const tag of tags) {
    // Next 16 requires an explicit cache-life profile. Expire immediately.
    revalidateTag(tag, { expire: 0 });
  }

  return NextResponse.json({
    revalidated: true,
    tags: [...new Set(tags)],
    now: Date.now(),
  });
}
