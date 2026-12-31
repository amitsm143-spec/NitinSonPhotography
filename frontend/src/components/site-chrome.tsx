"use client";

import { usePathname } from "next/navigation";
import type { PublicSettings } from "@/lib/types";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

/**
 * The public header and footer are hidden throughout /admin, where the studio
 * shell provides its own navigation and footer.
 */
export function SiteChrome({
  settings,
  children,
}: {
  settings: PublicSettings;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;

  return (
    <>
      {isAdmin ? null : (
        <SiteHeader
          studioName={settings.studioName.replace(" Photography", "")}
          logo={settings.logo}
          logoAlt={settings.logoAlt}
          socials={settings.socials}
        />
      )}
      <main id="main">{children}</main>
      {isAdmin ? null : <SiteFooter settings={settings} />}
    </>
  );
}
