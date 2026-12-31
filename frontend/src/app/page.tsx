import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Film,
  PenLine,
} from "lucide-react";
import {
  getBio,
  getBtsPosts,
  getCategories,
  getPhotos,
  getPublicSettings,
  getVideos,
} from "@/lib/api";
import { buildMetadata } from "@/lib/seo";
import { EditorialImage } from "@/components/editorial-image";
import { HomeHeroSlider } from "@/components/home-hero-slider";
import { Reveal, FadeIn } from "@/components/reveal";
import { PhotoCollection } from "@/components/photo-collection";
import { MasonryPhotoGrid } from "@/components/masonry-photo-grid";
import { formatDate } from "@/lib/utils";
import type { SliderSlide, Video } from "@/lib/types";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return buildMetadata({
    title: settings.seoTitle,
    description: settings.seoDescription,
    path: "/",
    image: settings.ogImage || null,
  });
}

export default async function HomePage() {
  const [settings, categories, featured, videos, bio, bts] = await Promise.all([
    getPublicSettings(),
    getCategories(),
    getPhotos({ featured: true, limit: 8 }),
    getVideos(),
    getBio(),
    getBtsPosts(),
  ]);

  const selected = featured.items.slice(0, 4);
  const heroVideo = videos[0];
  const latestBts = bts.slice(0, 2);
  const activeCategories = categories.filter((category) => category.active);

  const fallbackSlides: SliderSlide[] = featured.items.flatMap((photo) =>
    photo.image
      ? [{ id: photo.id, caption: photo.title, image: photo.image }]
      : [],
  );
  const heroSlides = settings.slider.length
    ? settings.slider
    : fallbackSlides.slice(0, 5);

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-obsidian text-paper">
        <div className="absolute inset-0">
          <HomeHeroSlider slides={heroSlides} video={heroVideo} />
        </div>

        <div className="shell relative flex min-h-[86svh] flex-col justify-end pb-12 pt-28 lg:min-h-[92svh] lg:pb-16">
          <FadeIn delay={0.1}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.62rem] uppercase tracking-[0.3em] text-paper/70">
              <span className="text-bronze">Dr. Nitin Sonawane</span>
              <span className="h-px w-8 bg-paper/30" />
              <span>Photojournalism</span>
              <span className="h-px w-8 bg-paper/30" />
              <span>Since 1990</span>
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <h1 className="display-xl mt-7 max-w-5xl text-paper">
              Thirty-five years
              <br />
              <span className="italic text-paper/85">of looking closely.</span>
            </h1>
          </FadeIn>

          <FadeIn delay={0.35}>
            <div className="mt-9 grid gap-8 border-t border-paper/15 pt-8 md:grid-cols-12 md:items-end">
              <p className="measure text-[0.95rem] leading-relaxed text-paper/70 md:col-span-6 lg:text-base">
                {settings.tagline}
              </p>
              <div className="flex flex-wrap items-center gap-4 md:col-span-6 md:justify-end">
                <Link
                  href="/galleries"
                  className="group inline-flex items-center gap-3 bg-paper px-6 py-3.5 text-[0.68rem] uppercase tracking-[0.22em] text-ink transition-colors hover:bg-bronze hover:text-white"
                >
                  Enter the archive
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/bio"
                  className="inline-flex items-center gap-2 border border-paper/30 px-6 py-3.5 text-[0.68rem] uppercase tracking-[0.22em] text-paper/85 transition-colors hover:border-paper hover:text-paper"
                >
                  The photographer
                </Link>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* INTRO */}
      <section className="shell py-20 lg:py-28">
        <div className="grid gap-12 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-4">
            <Reveal>
              <p className="eyebrow">The Practice</p>
              <div className="mt-8 space-y-6 border-l border-line pl-6">
                <div>
                  <p className="font-serif text-5xl text-ink">35</p>
                  <p className="mt-1 text-[0.65rem] uppercase tracking-[0.2em] text-muted">
                    Years in the field
                  </p>
                </div>
                <div>
                  <p className="font-serif text-5xl text-ink">
                    {activeCategories.length}
                  </p>
                  <p className="mt-1 text-[0.65rem] uppercase tracking-[0.2em] text-muted">
                    Working series
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
          <div className="md:col-span-8">
            <Reveal delay={0.1}>
              <p className="font-serif text-3xl leading-[1.25] text-ink lg:text-[2.6rem]">
                {bio.intro ||
                  "A photojournalist’s archive is a record of attention — the people, places and small histories that a news cycle rarely has time to hold."}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link href="/galleries" className="editorial-link text-sm text-ink">
                  Browse the series <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href="/bio" className="editorial-link text-sm text-ink">
                  Read the full biography <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SELECTED WORK */}
      <section className="shell pb-20 lg:pb-28">
        <div className="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-10">
          <div>
            <p className="eyebrow">Selected Photographs</p>
            <h2 className="display-md mt-3 text-ink">From the archive</h2>
          </div>
          <Link
            href="/galleries"
            className="group inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.2em] text-ink"
          >
            All galleries
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-12">
          <MasonryPhotoGrid photos={selected} categories={activeCategories} />
        </div>
      </section>

      {/* GALLERIES */}
      <section className="bg-cream/50 py-20 lg:py-28">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">The Series</p>
              <h2 className="display-md mt-3 text-ink">Galleries & essays</h2>
            </div>
            <p className="measure text-sm leading-relaxed text-muted">
              Six bodies of work, from long-form social reportage to the working
              archive of a newspaper life.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {activeCategories.map((category, index) => (
              <Reveal key={category.id} delay={Math.min(index * 0.05, 0.2)}>
                <Link
                  href={`/galleries/${category.slug}`}
                  className="group block"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-cream">
                    <EditorialImage
                      asset={category.cover}
                      variant="display"
                      sizes="(min-width: 1024px) 30vw, (min-width: 768px) 46vw, 100vw"
                      className="transition-transform duration-[1200ms] group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <span className="text-[0.6rem] uppercase tracking-[0.2em] text-paper/60 mb-2 block">
                        {category.photoCount} photographs
                      </span>
                      <h3 className="font-serif text-xl leading-tight text-paper transition-colors group-hover:text-bronze">
                        {category.name}
                      </h3>
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm leading-relaxed text-muted line-clamp-3">
                      {category.description}
                    </p>
                    <div className="mt-4 flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.18em] text-muted">
                      <span className="relative">
                        Explore series
                        <ArrowRight className="inline-block h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* VIDEO */}
      {heroVideo ? (
        <section className="shell py-20 lg:py-28">
          <div className="grid items-center gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <Reveal>
                <p className="eyebrow">Moving Image</p>
                <h2 className="display-md mt-3 text-ink">
                  Field dispatches & conversations
                </h2>
                <p className="measure mt-5 text-sm leading-relaxed text-muted">
                  Short documentaries, exhibition walkthroughs and long-form
                  interviews about the work behind the photographs.
                </p>
                <Link
                  href="/video"
                  className="group mt-8 inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.2em] text-ink"
                >
                  Watch the films
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </div>
            <div className="md:col-span-7">
              <Reveal delay={0.1}>
                <Link
                  href="/video"
                  className="group relative block aspect-video overflow-hidden bg-obsidian"
                >
                  <EditorialImage
                    asset={heroVideo.poster}
                    variant="display"
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    className="opacity-85 transition-transform duration-[1200ms] group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-0 bg-obsidian/20" />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/50 bg-obsidian/30 text-white backdrop-blur-sm transition-transform duration-500 group-hover:scale-110">
                      <Film className="h-6 w-6" strokeWidth={1.5} />
                    </span>
                  </span>
                  <span className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                    <span>
                      <span className="block text-[0.6rem] uppercase tracking-[0.22em] text-paper/60">
                        {heroVideo.category}
                        {heroVideo.duration ? ` · ${heroVideo.duration}` : ""}
                      </span>
                      <span className="mt-1 block font-serif text-2xl text-paper">
                        {heroVideo.title}
                      </span>
                    </span>
                  </span>
                </Link>
              </Reveal>
            </div>
          </div>
        </section>
      ) : null}

      {/* QUOTE / BIO */}
      <section className="relative overflow-hidden bg-obsidian py-20 text-paper lg:py-28">
        <div className="shell grid gap-12 md:grid-cols-12 md:items-center">
          <div className="md:col-span-4">
            <Reveal>
              <div className="relative aspect-[4/5] overflow-hidden bg-white/5">
                <EditorialImage
                  asset={bio.portrait}
                  variant="display"
                  sizes="(min-width: 1024px) 30vw, 100vw"
                  className="opacity-90"
                />
              </div>
              <p className="mt-5 text-[0.62rem] uppercase tracking-[0.22em] text-paper/50">
                Dr. Nitin Sonawane · Pune
              </p>
            </Reveal>
          </div>
          <div className="md:col-span-8 md:pl-10">
            <Reveal delay={0.1}>
              <p className="eyebrow text-paper/50">In his own words</p>
              <blockquote className="mt-8 font-serif text-3xl leading-[1.25] text-paper lg:text-[2.7rem]">
                “{bio.quote || "A photograph is not the end of a conversation. It is the beginning of one."}”
              </blockquote>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-paper/15 pt-8">
                <Link
                  href="/bio"
                  className="group inline-flex items-center gap-3 text-[0.68rem] uppercase tracking-[0.2em] text-paper"
                >
                  Read the biography
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/contact"
                  className="text-[0.68rem] uppercase tracking-[0.2em] text-paper/60 hover:text-paper"
                >
                  Get in touch
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* BTS */}
      {latestBts.length ? (
        <section className="shell py-20 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Field Notes</p>
              <h2 className="display-md mt-3 text-ink">Behind the scenes</h2>
            </div>
            <Link
              href="/behind-the-scenes"
              className="group inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.2em] text-ink"
            >
              All journals
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:gap-12">
            {latestBts.map((post, index) => (
              <Reveal key={post.id} delay={index * 0.08}>
                <Link href={`/behind-the-scenes/${post.slug}`} className="group block">
                  <div className="relative aspect-[16/10] overflow-hidden bg-cream">
                    <EditorialImage
                      asset={post.cover}
                      variant="display"
                      sizes="(min-width: 1024px) 46vw, 100vw"
                      className="transition-transform duration-[1200ms] group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-5 flex items-center gap-3 text-[0.62rem] uppercase tracking-[0.2em] text-muted">
                    <PenLine className="h-3.5 w-3.5 text-bronze" />
                    {formatDate(post.publishedAt)}
                    <span className="text-line">/</span>
                    {post.readingTime} min read
                  </div>
                  <h3 className="mt-3 font-serif text-2xl leading-snug text-ink transition-colors group-hover:text-bronze-deep">
                    {post.title}
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                    {post.excerpt}
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* CTA */}
      <section className="border-y border-line bg-cream/60 py-20 lg:py-24">
        <div className="shell grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <Reveal>
              <p className="eyebrow">Enquiries</p>
              <h2 className="display-lg mt-4 text-ink">
                A story worth <span className="italic">staying with.</span>
              </h2>
              <p className="measure mt-5 text-sm leading-relaxed text-muted">
                Editorial assignments, print sales and speaking invitations. Write to
                the studio with the shape of the story and a timeline.
              </p>
            </Reveal>
          </div>
          <div className="md:col-span-4 md:text-right">
            <Reveal delay={0.1}>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-3 bg-ink px-7 py-4 text-[0.68rem] uppercase tracking-[0.22em] text-paper transition-colors hover:bg-bronze"
              >
                <Camera className="h-4 w-4" strokeWidth={1.5} />
                Start a conversation
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
              {settings.contactEmail ? (
                <p className="mt-4 text-xs text-muted">{settings.contactEmail}</p>
              ) : null}
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
