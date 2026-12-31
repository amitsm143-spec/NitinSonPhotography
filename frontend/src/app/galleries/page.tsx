import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCategories, getGalleryGroups } from "@/lib/api";
import { buildMetadata } from "@/lib/seo";
import { EditorialImage } from "@/components/editorial-image";
import { Reveal } from "@/components/reveal";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "Galleries",
  description:
    "Six bodies of documentary work: social causes, rural and urban life, essays, press archives, exhibitions and street photography.",
  path: "/galleries",
});

export default async function GalleriesPage() {
  const [allCategories, groups] = await Promise.all([
    getCategories(),
    getGalleryGroups(),
  ]);
  const categories = allCategories.filter((category) => category.active);
  const activeGroups = groups.filter(
    (group) =>
      group.active &&
      categories.some((category) => category.group?.id === group.id),
  );
  return (
    <>
      <section className="border-b border-line bg-cream/40">
        <div className="shell pb-14 pt-20 lg:pb-20 lg:pt-28">
          <p className="eyebrow">The Archive</p>
          <h1 className="display-lg mt-4 max-w-4xl text-ink">
            Galleries & <span className="italic">documentary series</span>
          </h1>
          <p className="measure mt-6 text-[0.95rem] leading-relaxed text-muted">
            Thirty-five years of photographs, arranged by the concerns that have
            held across a working life: livelihood, water, labour, memory and the
            daily life of Indian towns and villages.
          </p>
          <p className="mt-8 text-[0.62rem] uppercase tracking-[0.22em] text-muted">
            {categories.length} series ·{" "}
            {categories.reduce((total, item) => total + item.photoCount, 0)}{" "}
            photographs
            {activeGroups.length ? ` · ${activeGroups.length} categories` : ""}
          </p>
        </div>
      </section>

      <section className="shell py-16 lg:py-24">
        <div className="grid gap-10 md:grid-cols-2 lg:gap-x-10 lg:gap-y-16">
          {categories.map((category, index) => (
            <Reveal
              key={category.id}
              delay={Math.min(index * 0.05, 0.25)}
              className={index % 2 === 1 ? "md:mt-16" : ""}
            >
              <Link href={`/galleries/${category.slug}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden bg-cream">
                  <EditorialImage
                    asset={category.cover}
                    variant="display"
                    sizes="(min-width: 1024px) 46vw, 100vw"
                    className="transition-transform duration-[1300ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  />
                  <span className="absolute inset-0 bg-obsidian/0 transition-colors duration-500 group-hover:bg-obsidian/15" />
                  <span className="absolute left-5 top-5 bg-paper/90 px-3 py-1.5 text-[0.58rem] uppercase tracking-[0.2em] text-ink/70">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {category.group ? (
                    <span className="absolute right-5 top-5 bg-obsidian/70 px-3 py-1.5 text-[0.58rem] uppercase tracking-[0.2em] text-paper/90 backdrop-blur-sm">
                      {category.group.name}
                    </span>
                  ) : null}
                </div>
                <div className="mt-6 flex items-start justify-between gap-6">
                  <div>
                    <h2 className="font-serif text-3xl leading-tight text-ink transition-colors group-hover:text-bronze-deep lg:text-4xl">
                      {category.name}
                    </h2>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                      {category.description}
                    </p>
                  </div>
                  <ArrowUpRight className="mt-2 h-5 w-5 shrink-0 text-ink transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </div>
                <p className="mt-4 text-[0.62rem] uppercase tracking-[0.2em] text-muted">
                  {category.photoCount} photographs
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
