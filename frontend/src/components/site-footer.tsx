import Link from "next/link";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { siteNav } from "@/lib/nav";
import type { PublicSettings } from "@/lib/types";
import { whatsappHref } from "@/lib/utils";
import { SiteLogo } from "@/components/site-logo";
import { SocialButtons } from "@/components/social-links";

export function SiteFooter({ settings }: { settings: PublicSettings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 border-t border-line bg-cream/60">
      <div className="shell py-16 lg:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="eyebrow">The Studio</p>
            <div className="mt-5">
              <SiteLogo
                logo={settings.logo}
                studioName={settings.studioName}
                alt={settings.logoAlt}
                sublabel="Photography"
                imageClassName="h-10 max-w-[200px] sm:h-11 sm:max-w-[220px] lg:h-12 lg:max-w-[240px]"
              />
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
              {settings.tagline}
            </p>
            <SocialButtons socials={settings.socials} className="mt-8" />
          </div>

          <div className="md:col-span-3">
            <p className="eyebrow">Explore</p>
            <ul className="mt-5 space-y-3">
              {siteNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="editorial-link text-sm text-ink/80 hover:text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="eyebrow">Enquiries</p>
            <ul className="mt-5 space-y-4 text-sm text-ink/80">
              {settings.contactEmail ? (
                <li>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="flex items-center gap-3 hover:text-bronze-deep"
                  >
                    <Mail className="h-4 w-4 text-bronze" strokeWidth={1.5} />
                    {settings.contactEmail}
                  </a>
                </li>
              ) : null}
              {settings.phone ? (
                <li>
                  <a
                    href={`tel:${settings.phone.replace(/\s/g, "")}`}
                    className="flex items-center gap-3 hover:text-bronze-deep"
                  >
                    <Phone className="h-4 w-4 text-bronze" strokeWidth={1.5} />
                    {settings.phone}
                  </a>
                </li>
              ) : null}
              {settings.whatsapp && settings.whatsappEnabled ? (
                <li>
                  <a
                    href={whatsappHref(settings.whatsapp, "Hello, I found your archive online.")}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 text-bronze-deep"
                  >
                    WhatsApp the studio
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
              ) : null}
            </ul>
            <p className="mt-6 text-xs leading-relaxed text-muted">{settings.city}</p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-line pt-8 text-[0.68rem] uppercase tracking-[0.18em] text-muted md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {settings.studioName}. All photographs are the property of the
            photographer.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/admin" className="hover:text-ink">
              Studio login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
