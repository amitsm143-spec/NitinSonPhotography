import type { MetadataRoute } from "next";
import { getBtsPosts, getCategories, getPhotos } from "@/lib/api";
import { siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, photos, bts] = await Promise.all([
    getCategories(),
    getPhotos({ limit: 100 }),
    getBtsPosts(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/galleries`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/video`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/bio`, changeFrequency: "yearly", priority: 0.8 },
    { url: `${siteUrl}/behind-the-scenes`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/contact`, changeFrequency: "yearly", priority: 0.6 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories
    .filter((category) => category.active)
    .map((category) => ({
      url: `${siteUrl}/galleries/${category.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    }));

  const photoRoutes: MetadataRoute.Sitemap = photos.items
    .filter((photo) => photo.status === "published" && photo.category?.slug)
    .map((photo) => ({
      url: `${siteUrl}/galleries/${photo.category!.slug}/${photo.slug}`,
      lastModified: photo.updatedAt ? new Date(photo.updatedAt) : new Date(),
      changeFrequency: "yearly",
      priority: 0.6,
    }));

  const btsRoutes: MetadataRoute.Sitemap = bts.map((post) => ({
    url: `${siteUrl}/behind-the-scenes/${post.slug}`,
    lastModified: post.publishedAt ? new Date(post.publishedAt) : new Date(),
    changeFrequency: "yearly",
    priority: 0.5,
  }));

  return [...staticRoutes, ...categoryRoutes, ...photoRoutes, ...btsRoutes];
}
