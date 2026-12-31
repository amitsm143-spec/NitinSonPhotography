import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, MapPin, Calendar } from "lucide-react";
import { getPhoto } from "@/lib/api";
import { absoluteUrl, buildMetadata, photoJsonLd } from "@/lib/seo";
import { EditorialImage } from "@/components/editorial-image";
import { PhotoCollection } from "@/components/photo-collection";
import { Reveal } from "@/components/reveal";
import { GalleryReadingProgress } from "@/components/reading-progress";
import { formatDate } from "@/lib/utils";

export const revalidate = 300;

type Params = Promise<{ category: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category, slug } = await params;
  const photo = await getPhoto(category, slug);
  if (!photo) return buildMetadata({ title: "Photograph not found", noindex: true });
  return buildMetadata({
    title: photo.title,
    description: photo.caption || photo.story,
    path: `/galleries/${category}/${slug}`,
    image: photo.image?.socialUrl || photo.image?.url || null,
    type: "article",
    publishedTime: photo.takenAt || undefined,
  });
}

export default async function PhotoPage({ params }: { params: Params }) {
  const { category, slug } = await params;
  const photo = await getPhoto(category, slug);
  if (!photo) notFound();

  const camera = photo.camera ?? {};
  const exif = photo.image?.exif ?? {};
  const meta = [
    { label: "Location", value: photo.location },
    { label: "Year", value: photo.year ? String(photo.year) : "" },
    { label: "First published", value: photo.publication },
    { label: "Medium", value: photo.publishedMedium },
    { label: "Camera", value: [camera.make, camera.model].filter(Boolean).join(" ") },
    { label: "Lens", value: camera.lens },
    { label: "Exposure", value: [camera.aperture, camera.shutter, camera.iso].filter(Boolean).join(" · ") },
    { label: "Credit", value: photo.credits },
  ].filter((item) => item.value);

  const jsonLd = photoJsonLd({
    title: photo.title,
    caption: photo.caption,
    image: photo.image?.url ?? "",
    url: `/galleries/${category}/${slug}`,
    year: photo.year,
    location: photo.location,
  });

  const related = photo.related ?? [];

  return (
    <>
      <div className="border-b border-line bg-cream/40">
        <div className="shell flex flex-wrap items-center justify-between gap-4 py-5">
          <Link
            href={`/galleries/${category}`}
            className="inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.22em] text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {photo.category?.name ?? "Gallery"}
          </Link>
          <p className="text-[0.62rem] uppercase tracking-[0.2em] text-muted">
            {photo.publishedMedium || "Archive"} · {photo.year ?? ""}
          </p>
        </div>
      </div>

      <GalleryReadingProgress />

      <article className="shell py-10 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-8">
            <div
              className="relative w-full overflow-hidden bg-obsidian"
              style={{ aspectRatio: photo.image ? String(photo.image.aspect) : "3 / 2" }}
            >
              <EditorialImage
                asset={photo.image}
                variant="full"
                sizes="(min-width: 1024px) 66vw, 100vw"
                priority
                quality={88}
              />
            </div>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">
              {photo.caption}
            </p>
          </div>

          <aside className="lg:col-span-4 lg:pl-4">
            <p className="eyebrow">{photo.category?.name}</p>
            <h1 className="mt-3 font-serif text-4xl leading-[1.08] text-ink lg:text-[2.9rem]">
              {photo.title}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-[0.7rem] uppercase tracking-[0.15em] text-muted">
              {photo.location ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-bronze" /> {photo.location}
                </span>
              ) : null}
              {photo.year ? (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-bronze" /> {photo.year}
                </span>
              ) : null}
            </div>

            {photo.story ? (
              <div
                className="prose-editorial story-body mt-8 text-[0.98rem]"
                dangerouslySetInnerHTML={{ __html: photo.story }}
              />
            ) : null}

            <dl className="mt-8 border-t border-line pt-6">
              {meta.map((item) => (
                <div
                  key={item.label}
                  className="grid grid-cols-3 gap-3 border-b border-line/60 py-3 text-[0.78rem] last:border-0"
                >
                  <dt className="uppercase tracking-[0.14em] text-muted">{item.label}</dt>
                  <dd className="col-span-2 text-ink/85">{item.value}</dd>
                </div>
              ))}
            </dl>

            {photo.printEdition?.available ? (
              <div className="mt-8 border border-line bg-cream/50 p-5">
                <p className="eyebrow">Fine Art Print</p>
                <p className="mt-2 text-sm leading-relaxed text-ink/80">
                  Available as a limited edition of{" "}
                  {photo.printEdition.editionSize ?? "—"} prints
                  {photo.printEdition.price
                    ? `, from ${new Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency: photo.printEdition.currency ?? "INR",
                        maximumFractionDigits: 0,
                      }).format(photo.printEdition.price)}`
                    : ""}
                  .
                </p>
                <Link
                  href={`/contact?photo=${encodeURIComponent(photo.slug)}&type=${encodeURIComponent("Fine Art Print Purchase")}`}
                  className="mt-4 inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.2em] text-bronze-deep"
                >
                  Enquire about a print <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <Link
                href={`/contact?photo=${encodeURIComponent(photo.slug)}`}
                className="mt-8 inline-flex items-center gap-2 border border-ink/20 px-5 py-3 text-[0.66rem] uppercase tracking-[0.2em] text-ink transition-colors hover:border-bronze hover:text-bronze-deep"
              >
                Enquire about this photograph <ArrowUpRight className="h-4 w-4" />
              </Link>
            )}

            {photo.tags?.length ? (
              <ul className="mt-8 flex flex-wrap gap-2">
                {photo.tags.map((tag) => (
                  <li
                    key={tag}
                    className="border border-line px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.14em] text-muted"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}

            {photo.isPlaceholder ? (
              <p className="mt-6 text-[0.65rem] leading-relaxed text-muted">
                Demo record: the image and caption are placeholders and will be
                replaced with a verified photograph before publication.
              </p>
            ) : null}

            {photo.updatedAt ? (
              <p className="mt-4 text-[0.6rem] uppercase tracking-[0.16em] text-muted/70">
                Record updated {formatDate(photo.updatedAt)}
              </p>
            ) : null}
          </aside>
        </div>

        {related.length ? (
          <section className="mt-20 border-t border-line pt-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-serif text-3xl text-ink">More from this series</h2>
              <Link
                href={`/galleries/${category}`}
                className="text-[0.66rem] uppercase tracking-[0.2em] text-bronze-deep"
              >
                View all
              </Link>
            </div>
            <div className="mt-8">
              <PhotoCollection photos={related} columns="uniform" />
            </div>
          </section>
        ) : null}
      </article>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
