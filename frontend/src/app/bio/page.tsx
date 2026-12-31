import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getBio } from "@/lib/api";
import { buildMetadata, absoluteUrl } from "@/lib/seo";
import { EditorialImage } from "@/components/editorial-image";
import { Reveal } from "@/components/reveal";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const bio = await getBio();
  return buildMetadata({
    title: "Biography",
    description: bio.intro,
    path: "/bio",
    image: bio.portrait?.socialUrl || bio.portrait?.url || null,
  });
}

export default async function BioPage() {
  const bio = await getBio();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: "Dr. Nitin Sonawane",
      jobTitle: "Photojournalist and Documentary Photographer",
      description: bio.intro,
      url: absoluteUrl("/bio"),
      image: bio.portrait?.url ? absoluteUrl(bio.portrait.url) : undefined,
    },
  };

  return (
    <>
      <section className="border-b border-line bg-cream/40">
        <div className="shell grid gap-10 pb-14 pt-20 md:grid-cols-12 md:items-end lg:pb-20 lg:pt-28">
          <div className="md:col-span-8">
            <p className="eyebrow">Biography</p>
            <h1 className="display-lg mt-4 text-ink">
              {bio.headline || "Thirty-five years of looking closely."}
            </h1>
            <p className="measure mt-6 text-[1.02rem] leading-relaxed text-ink/75">
              {bio.intro}
            </p>
          </div>
          <div className="md:col-span-4">
            <p className="text-[0.62rem] uppercase leading-relaxed tracking-[0.2em] text-muted">
              Photojournalist · Writer
              <br />
              Documentary photographer
              <br />
              Pune, Maharashtra
            </p>
          </div>
        </div>
      </section>

      <section className="shell py-16 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal>
              <div className="relative aspect-[4/5] overflow-hidden bg-cream">
                <EditorialImage
                  asset={bio.portrait}
                  variant="display"
                  sizes="(min-width: 1024px) 40vw, 100vw"
                />
              </div>
              <p className="mt-4 text-[0.6rem] uppercase tracking-[0.2em] text-muted">
                Portrait of the photographer · Studio archive
              </p>
              {bio.quote ? (
                <blockquote className="mt-10 border-l border-bronze pl-5 font-serif text-2xl leading-snug text-ink">
                  “{bio.quote}”
                </blockquote>
              ) : null}
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={0.1}>
              {bio.narrative ? (
                <div
                  className="prose-editorial story-body"
                  dangerouslySetInnerHTML={{ __html: bio.narrative }}
                />
              ) : null}
              {bio.approach ? (
                <div className="mt-12 border-t border-line pt-8">
                  <p className="eyebrow">Approach</p>
                  <div
                    className="prose-editorial mt-4"
                    dangerouslySetInnerHTML={{ __html: bio.approach }}
                  />
                </div>
              ) : null}
            </Reveal>
          </div>
        </div>
      </section>

      {bio.socialCauses?.length ? (
        <section className="border-y border-line bg-cream/50 py-16 lg:py-24">
          <div className="shell">
            <p className="eyebrow">Concerns</p>
            <h2 className="display-md mt-3 text-ink">What the work returns to</h2>
            <div className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
              {bio.socialCauses.map((cause, index) => (
                <Reveal key={cause.title} delay={Math.min(index * 0.05, 0.2)}>
                  <div className="border-t border-line pt-5">
                    <span className="text-[0.6rem] uppercase tracking-[0.2em] text-bronze-deep">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-2 font-serif text-xl text-ink">{cause.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {cause.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {bio.timeline?.length ? (
        <section className="shell py-16 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow">A Working Life</p>
              <h2 className="display-md mt-3 text-ink">Timeline</h2>
            </div>
            <div className="lg:col-span-8">
              <ol className="border-t border-line">
                {bio.timeline.map((item) => (
                  <li
                    key={`${item.period}-${item.title}`}
                    className="grid gap-3 border-b border-line py-6 md:grid-cols-12"
                  >
                    <span className="text-[0.66rem] uppercase tracking-[0.18em] text-bronze-deep md:col-span-3">
                      {item.period}
                    </span>
                    <div className="md:col-span-9">
                      <h3 className="font-serif text-xl text-ink">{item.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      ) : null}

      <section className="border-t border-line py-16 lg:py-24">
        <div className="shell grid gap-12 md:grid-cols-2 lg:grid-cols-3">
          {bio.exhibitions?.length ? (
            <div>
              <p className="eyebrow">Exhibitions</p>
              <ul className="mt-6 space-y-5">
                {bio.exhibitions.map((item, index) => (
                  <li key={`${item.year}-${index}`} className="border-t border-line pt-3">
                    <p className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">
                      {item.year}
                    </p>
                    <p className="mt-1 font-serif text-lg leading-snug text-ink">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted">
                      {[item.venue, item.location].filter(Boolean).join(" · ")}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {bio.press?.length ? (
            <div>
              <p className="eyebrow">Selected Press</p>
              <ul className="mt-6 space-y-5">
                {bio.press.map((item, index) => (
                  <li key={`${item.year}-${index}`} className="border-t border-line pt-3">
                    <p className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">
                      {item.year} · {item.outlet}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink/80">
                      {item.title}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div>
            {bio.publishedWorks?.length ? (
              <>
                <p className="eyebrow">Published Work</p>
                <ul className="mt-6 space-y-5">
                  {bio.publishedWorks.map((item, index) => (
                    <li key={`${item.year}-${index}`} className="border-t border-line pt-3">
                      <p className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">
                        {item.year}
                      </p>
                      <p className="mt-1 font-serif text-lg leading-snug text-ink">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted">{item.publisher}</p>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            <div className="mt-10 border border-line bg-cream/50 p-5">
              <p className="text-sm leading-relaxed text-ink/80">
                For assignments, lectures and print enquiries, write to the studio.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-flex items-center gap-2 text-[0.66rem] uppercase tracking-[0.2em] text-bronze-deep"
              >
                Contact <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
