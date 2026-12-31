import type { Metadata } from "next";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "http://localhost:3000";

export function absoluteUrl(path = "/") {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export const defaultDescription =
  "Thirty-five years of photojournalism: social causes, rural and urban life, documentary essays, exhibitions and the newspaper archive of Dr. Nitin Sonawane.";

export function buildMetadata(input: {
  title: string;
  description?: string;
  path?: string;
  image?: string | null;
  type?: "website" | "article";
  noindex?: boolean;
  publishedTime?: string;
}): Metadata {
  const description = input.description || defaultDescription;
  const image = input.image || "/og-default.png";
  const url = absoluteUrl(input.path ?? "/");
  return {
    title: input.title,
    description,
    alternates: { canonical: url },
    robots: input.noindex
      ? { index: false, follow: false }
      : { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      title: input.title,
      description,
      url,
      siteName: "Nitin Sonawane Photography",
      type: input.type ?? "website",
      locale: "en_IN",
      images: [{ url: image, width: 1200, height: 630, alt: input.title }],
      ...(input.publishedTime ? { publishedTime: input.publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description,
      images: [image],
    },
  };
}

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Dr. Nitin Sonawane",
    jobTitle: "Photojournalist and Documentary Photographer",
    description:
      "Veteran photojournalist with more than 35 years of experience documenting social causes through photography and writing.",
    url: siteUrl,
    image: absoluteUrl("/og-default.png"),
    knowsAbout: [
      "Photojournalism",
      "Documentary Photography",
      "Social Justice",
      "Visual Storytelling",
    ],
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Nitin Sonawane Photography",
    description: defaultDescription,
    url: siteUrl,
    areaServed: "India",
    knowsAbout: ["Photojournalism", "Documentary photography", "Editorial photography"],
  };
}

export function galleryJsonLd(input: {
  name: string;
  description: string;
  url: string;
  images: { url: string; caption: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: input.name,
    description: input.description,
    url: input.url,
    image: input.images.map((image) => ({
      "@type": "ImageObject",
      contentUrl: absoluteUrl(image.url),
      caption: image.caption,
    })),
  };
}

export function photoJsonLd(photo: {
  title: string;
  caption: string;
  image: string;
  url: string;
  year?: number | null;
  location?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    name: photo.title,
    description: photo.caption,
    contentUrl: absoluteUrl(photo.image),
    url: absoluteUrl(photo.url),
    datePublished: photo.year ? String(photo.year) : undefined,
    contentLocation: photo.location
      ? { "@type": "Place", name: photo.location }
      : undefined,
    creator: {
      "@type": "Person",
      name: "Dr. Nitin Sonawane",
    },
  };
}
