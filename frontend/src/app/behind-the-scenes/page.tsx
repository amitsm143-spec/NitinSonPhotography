import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getBtsPosts } from "@/lib/api";
import { buildMetadata } from "@/lib/seo";
import { EditorialImage } from "@/components/editorial-image";
import { Reveal } from "@/components/reveal";
import { formatDate } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "Behind the Scenes",
  description:
    "Field notes, contact sheets and working journals from three decades of documentary practice.",
  path: "/behind-the-scenes",
});

export default async function BtsPage() {
  const posts = await getBtsPosts();
  return (
    <>
      <section className="border-b border-line bg-cream/40">
        <div className="shell pb-12 pt-20 lg:pb-16 lg:pt-28">
          <p className="eyebrow">Field Notes</p>
          <h1 className="display-lg mt-4 text-ink">
            Behind the <span className="italic">scenes</span>
          </h1>
          <p className="measure mt-6 text-[0.95rem] leading-relaxed text-muted">
            Working journals on process, patience and the unglamorous parts of
            documentary practice: return visits, contact sheets, editing and the
            ethics of permission.
          </p>
        </div>
      </section>

      <section className="shell py-14 lg:py-20">
        {posts.length ? (
          <div className="grid gap-12 md:grid-cols-2 lg:gap-x-10 lg:gap-y-16">
            {posts.map((post, index) => (
              <Reveal
                key={post.id}
                delay={Math.min(index * 0.05, 0.25)}
                className={index % 2 === 1 ? "md:mt-12" : ""}
              >
                <Link href={`/behind-the-scenes/${post.slug}`} className="group block">
                  <div className="relative aspect-[16/10] overflow-hidden bg-cream">
                    <EditorialImage
                      asset={post.cover}
                      variant="display"
                      sizes="(min-width: 1024px) 46vw, 100vw"
                      className="transition-transform duration-[1200ms] group-hover:scale-[1.03]"
                    />
                    <span className="absolute inset-0 bg-obsidian/0 transition-colors group-hover:bg-obsidian/10" />
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-3 text-[0.62rem] uppercase tracking-[0.2em] text-muted">
                    <span>{formatDate(post.publishedAt)}</span>
                    <span className="text-line">/</span>
                    <span>{post.readingTime} min read</span>
                    {post.tags?.[0] ? (
                      <>
                        <span className="text-line">/</span>
                        <span>{post.tags[0]}</span>
                      </>
                    ) : null}
                  </div>
                  <h2 className="mt-3 font-serif text-3xl leading-tight text-ink transition-colors group-hover:text-bronze-deep">
                    {post.title}
                  </h2>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
                    {post.excerpt}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 text-[0.64rem] uppercase tracking-[0.2em] text-bronze-deep">
                    Read journal <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="font-serif text-2xl text-ink">
            The working journals will be published here soon.
          </p>
        )}
      </section>
    </>
  );
}
