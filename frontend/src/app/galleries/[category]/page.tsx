import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getCategory, getPhotos } from "@/lib/api";
import { buildMetadata, galleryJsonLd, absoluteUrl } from "@/lib/seo";
import { PhotoCollection } from "@/components/photo-collection";
import { GalleryReadingProgress } from "@/components/reading-progress";

export const revalidate = 300;

type Params = Promise<{ category: string }>;
type Search = Promise<{ page?: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await getCategory(slug);
  if (!category) return buildMetadata({ title: "Gallery not found", noindex: true });
  return buildMetadata({
    title: category.seoTitle || category.name,
    description: category.seoDescription || category.description,
    path: `/galleries/${category.slug}`,
    image: category.cover?.socialUrl || category.cover?.url || null,
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const { category: slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const category = await getCategory(slug);
  if (!category) notFound();

  const photos = await getPhotos({ category: slug, page, limit: 24 });

  const jsonLd = galleryJsonLd({
    name: category.name,
    description: category.description,
    url: absoluteUrl(`/galleries/${category.slug}`),
    images: photos.items
      .filter((photo) => photo.image?.url)
      .map((photo) => ({ url: photo.image!.url, caption: photo.caption || photo.title })),
  });

  return (
    <>
      <section className="border-b border-line bg-cream/40">
        <div className="shell pb-12 pt-10 lg:pb-16 lg:pt-14">
          <Link
            href="/galleries"
            className="inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.22em] text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All galleries
          </Link>
          <div className="mt-10 grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <p className="eyebrow">Series</p>
              <h1 className="display-lg mt-3 text-ink">{category.name}</h1>
            </div>
            <div className="md:col-span-4">
              <p className="text-[0.62rem] uppercase tracking-[0.22em] text-muted">
                {category.photoCount} photographs
              </p>
            </div>
          </div>
          <div className="mt-8 grid gap-6 border-t border-line pt-6 md:grid-cols-12">
            <p className="measure text-[0.95rem] leading-relaxed text-ink/80 md:col-span-6">
              {category.description}
            </p>
            <p className="measure text-sm leading-relaxed text-muted md:col-span-6">
              {category.editorialDescription}
            </p>
          </div>
        </div>
      </section>

      <GalleryReadingProgress />

      <section className="shell py-14 lg:py-20">
        <PhotoCollection photos={photos.items} />

        {photos.meta.pages > 1 ? (
          <nav
            className="mt-16 flex items-center justify-between border-t border-line pt-8"
            aria-label="Gallery pagination"
          >
            {photos.meta.hasPrev ? (
              <Link
                href={`/galleries/${category.slug}?page=${page - 1}`}
                className="inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.2em] text-ink"
              >
                <ArrowLeft className="h-4 w-4" /> Previous
              </Link>
            ) : (
              <span />
            )}
            <span className="text-[0.62rem] uppercase tracking-[0.2em] text-muted">
              Page {photos.meta.page} of {photos.meta.pages}
            </span>
            {photos.meta.hasNext ? (
              <Link
                href={`/galleries/${category.slug}?page=${page + 1}`}
                className="inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.2em] text-ink"
              >
                Next <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        ) : null}
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
