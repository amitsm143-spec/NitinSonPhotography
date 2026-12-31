import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/site-chrome";
import { ImageProtection } from "@/components/image-protection";
import { getPublicSettings } from "@/lib/api";
import { buildMetadata, organizationJsonLd, personJsonLd, siteUrl } from "@/lib/seo";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const base = buildMetadata({
    title: settings.seoTitle,
    description: settings.seoDescription,
    image: settings.ogImage || null,
  });
  return {
    ...base,
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.seoTitle,
      template: `%s — ${settings.studioName}`,
    },
    keywords: [
      "Nitin Sonawane",
      "photojournalism",
      "documentary photography",
      "Indian photojournalist",
      "social causes photography",
      "photo archive",
    ],
    authors: [{ name: "Dr. Nitin Sonawane" }],
    creator: "Dr. Nitin Sonawane",
    formatDetection: { telephone: false, address: false, email: false },
    icons: settings.logo?.url ? { icon: settings.logo.url } : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getPublicSettings();
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-paper text-ink antialiased">
        <ImageProtection enabled={settings.imageProtection} />
        <SiteChrome settings={settings}>{children}</SiteChrome>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }}
        />
      </body>
    </html>
  );
}
