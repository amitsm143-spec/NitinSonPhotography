import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getPublicSettings } from "@/lib/api";
import { buildMetadata } from "@/lib/seo";
import { ContactForm } from "@/components/contact-form";
import { whatsappHref } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "Contact",
  description:
    "Write to the studio about editorial assignments, fine art prints or lectures with Dr. Nitin Sonawane.",
  path: "/contact",
});

type Search = Promise<{ photo?: string; type?: string }>;

export default async function ContactPage({ searchParams }: { searchParams: Search }) {
  const settings = await getPublicSettings();
  const { photo, type } = await searchParams;

  return (
    <>
      <section className="border-b border-line bg-cream/40">
        <div className="shell pb-12 pt-20 lg:pb-16 lg:pt-28">
          <p className="eyebrow">Contact</p>
          <h1 className="display-lg mt-4 max-w-3xl text-ink">
            Begin a <span className="italic">conversation</span>
          </h1>
          <p className="measure mt-6 text-[0.95rem] leading-relaxed text-muted">
            Editorial assignments, print sales and lectures. Tell the studio what you
            are working on and when it needs to happen.
          </p>
        </div>
      </section>

      <section className="shell grid gap-12 py-14 lg:grid-cols-12 lg:gap-16 lg:py-20">
        <div className="lg:col-span-7">
          <ContactForm
            defaultType={type}
            photoSlug={photo}
            whatsapp={settings.whatsapp}
            whatsappEnabled={settings.whatsappEnabled}
            email={settings.contactEmail}
          />
        </div>

        <aside className="lg:col-span-5 lg:pl-8">
          <div className="border-t border-line pt-6">
            <p className="eyebrow">The Studio</p>
            <p className="mt-4 font-serif text-2xl text-ink">{settings.studioName}</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted">
              <MapPin className="h-4 w-4 text-bronze" strokeWidth={1.5} />
              {settings.city}
            </p>
          </div>

          <div className="mt-8 space-y-4 border-t border-line pt-6 text-sm">
            {settings.contactEmail ? (
              <a
                href={`mailto:${settings.contactEmail}`}
                className="flex items-center gap-3 text-ink/80 hover:text-bronze-deep"
              >
                <Mail className="h-4 w-4 text-bronze" strokeWidth={1.5} />
                {settings.contactEmail}
              </a>
            ) : null}
            {settings.phone ? (
              <a
                href={`tel:${settings.phone.replace(/\s/g, "")}`}
                className="flex items-center gap-3 text-ink/80 hover:text-bronze-deep"
              >
                <Phone className="h-4 w-4 text-bronze" strokeWidth={1.5} />
                {settings.phone}
              </a>
            ) : null}
            {settings.whatsapp && settings.whatsappEnabled ? (
              <a
                href={whatsappHref(
                  settings.whatsapp,
                  "Hello, I would like to discuss a story or assignment.",
                )}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center gap-3 text-ink/80 hover:text-bronze-deep"
              >
                <MessageCircle className="h-4 w-4 text-bronze" strokeWidth={1.5} />
                WhatsApp
              </a>
            ) : null}
          </div>

          <div className="mt-10 border border-line bg-cream/50 p-6">
            <p className="eyebrow">A note on process</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Every enquiry is read personally. For assignments, include the story,
              the publication, the expected duration and any access constraints. For
              print enquiries, include the photograph title and preferred size.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 text-[0.62rem] uppercase tracking-[0.16em] text-muted">
            <div className="border-t border-line pt-3">
              <p className="text-bronze-deep">Editorial</p>
              <p className="mt-1 normal-case tracking-normal text-xs leading-relaxed">
                Assignments, syndication and picture research.
              </p>
            </div>
            <div className="border-t border-line pt-3">
              <p className="text-bronze-deep">Prints</p>
              <p className="mt-1 normal-case tracking-normal text-xs leading-relaxed">
                Limited editions, framed or unframed.
              </p>
            </div>
            <div className="border-t border-line pt-3">
              <p className="text-bronze-deep">Archive</p>
              <p className="mt-1 normal-case tracking-normal text-xs leading-relaxed">
                Research visits and reference requests.
              </p>
            </div>
            <div className="border-t border-line pt-3">
              <p className="text-bronze-deep">Speaking</p>
              <p className="mt-1 normal-case tracking-normal text-xs leading-relaxed">
                Lectures, panels and portfolio reviews.
              </p>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
