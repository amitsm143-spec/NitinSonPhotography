"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { siteNav } from "@/lib/nav";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/lib/types";
import { SiteLogo } from "@/components/site-logo";
import { SocialIconLinks, type Socials } from "@/components/social-links";

interface SiteHeaderProps {
  studioName?: string;
  logo?: ImageAsset | null;
  logoAlt?: string;
  socials?: Socials | null;
}

export function SiteHeader({
  studioName = "Photography Portfolio",
  logo,
  logoAlt,
  socials,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-colors duration-500",
        scrolled || open
          ? "border-line bg-paper/95 backdrop-blur-md"
          : "border-transparent bg-paper",
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <div className="shell flex h-[72px] items-center justify-between gap-6 lg:h-[84px]">
        <Link href="/" className="group" aria-label={`${studioName} — home`}>
          <SiteLogo logo={logo} studioName={studioName} alt={logoAlt} priority />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {siteNav.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-[0.72rem] uppercase tracking-[0.2em] transition-colors duration-300",
                  active ? "text-bronze-deep" : "text-ink/70 hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <SocialIconLinks socials={socials} />
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="flex h-11 w-11 items-center justify-center border border-ink/15 text-ink lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div
        id="mobile-menu"
        className={cn(
          "border-t border-line bg-paper lg:hidden",
          open ? "block" : "hidden",
        )}
      >
        <nav className="shell flex flex-col py-6" aria-label="Mobile">
          {siteNav.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-baseline justify-between border-b border-line/70 py-4 font-serif text-2xl text-ink last:border-0"
            >
              <span>{item.label}</span>
              <span className="text-[0.6rem] uppercase tracking-[0.2em] text-muted">
                0{index + 1}
              </span>
            </Link>
          ))}
          <SocialIconLinks socials={socials} className="mt-6" iconClassName="h-5 w-5" />
        </nav>
      </div>
    </header>
  );
}
