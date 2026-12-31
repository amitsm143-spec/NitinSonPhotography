import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getBtsPost, getBtsPosts } from "@/lib/api";
import { buildMetadata } from "@/lib/seo";
import { EditorialImage } from "@/components/editorial-image";
import { formatDate } from "@/lib/utils";

export const revalidate = 300;

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBtsPost(slug);
  if (!post) return buildMetadata({ title: "Journal not found", noindex: true });
  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/behind-the-scenes/${slug}`,
    image: post.cover?.socialUrl || post.cover?.url || null,
    type: "article",
    publishedTime: post.publishedAt,
  });
}

export default async function BtsPostPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [post, all] = await Promise.all([getBtsPost(slug), getBtsPosts()]);
  if (!post) notFound();

  const index = all.findIndex((item) => item.slug === slug);
  const next = index >= 0 ? all[(index + 1) % all.length] : null;
  const previous = index > 0 ? all[index - 1] : null;

  return (
    <>
      <section className="bg-cream/40">
        <div className="shell pt-8">
          <Link
            href="/behind-the-scenes"
            className="inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.22em] text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All journals
          </Link>
        </div>
        <div className="shell pb-12 pt-10 lg:pb-16">
          <div className="mx-auto max-w-3xl">
            <p className="eyebrow">Field Notes</p>
            <h1 className="mt-4 font-serif text-4xl leading-[1.1] text-ink lg:text-6xl">
              {post.title}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-ink/70">{post.excerpt}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-[0.62rem] uppercase tracking-[0.2em] text-muted">
              <span>{formatDate(post.publishedAt)}</span>
              <span className="text-line">/</span>
              <span>{post.readingTime} min read</span>
              {post.tags?.length ? (
                <>
                  <span className="text-line">/</span>
                  <span>{post.tags.join(" · ")}</span>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <article className="shell py-12 lg:py-16">
        <div className="mx-auto max-w-5xl">
          <div className="relative aspect-[16/9] overflow-hidden bg-cream">
            <EditorialImage
              asset={post.cover}
              variant="full"
              sizes="(min-width: 1024px) 80vw, 100vw"
              priority
            />
          </div>

          <div className="mx-auto mt-12 max-w-2xl">
            {post.content ? (
              <div
                className="prose-editorial story-body"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
            ) : null}

            {post.gallery?.length ? (
              <div className="mt-14">
                <p className="eyebrow">From the contact sheet</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {post.gallery.map((src, galleryIndex) => (
                    <figure
                      key={src}
                      className="relative aspect-[4/3] overflow-hidden bg-cream"
                    >
                      <Image
                        src={src}
                        alt={`${post.title} — contact sheet image ${galleryIndex + 1}`}
                        fill
                        sizes="(min-width: 640px) 40vw, 100vw"
                        className="object-cover"
                      />
                    </figure>
                  ))}
                </div>
              </div>
            ) : null}

            {post.isPlaceholder ? (
              <p className="mt-10 border-t border-line pt-5 text-[0.68rem] leading-relaxed text-muted">
                Demo journal: this text and its images are placeholders for the
                photographer&apos;s published field notes.
              </p>
            ) : null}
          </div>
        </div>

        <nav className="mx-auto mt-20 flex max-w-5xl flex-col justify-between gap-4 border-t border-line pt-8 sm:flex-row">
          {previous ? (
            <Link href={`/behind-the-scenes/${previous.slug}`} className="group max-w-xs">
              <span className="text-[0.6rem] uppercase tracking-[0.2em] text-muted">
                Previous journal
              </span>
              <span className="mt-1 block font-serif text-xl text-ink group-hover:text-bronze-deep">
                {previous.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/behind-the-scenes/${next.slug}`}
              className="group max-w-xs sm:text-right"
            >
              <span className="text-[0.6rem] uppercase tracking-[0.2em] text-muted">
                Next journal
              </span>
              <span className="mt-1 block font-serif text-xl text-ink group-hover:text-bronze-deep">
                {next.title}
              </span>
            </Link>
          ) : (
            <Link
              href="/behind-the-scenes"
              className="text-[0.66rem] uppercase tracking-[0.2em] text-bronze-deep"
            >
              All journals <ArrowUpRight className="inline h-4 w-4" />
            </Link>
          )}
        </nav>
      </article>
    </>
  );
}
