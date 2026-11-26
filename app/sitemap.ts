import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";
import { getPublishedWork } from "@/lib/work";
import { getPublishedEssays } from "@/lib/writing";

export const dynamic = "force-static";

/** Drafts are never listed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = [
    "",
    "/framework",
    "/work",
    "/governance",
    "/writing",
    "/talks",
    "/about",
    "/contact",
    "/impressum",
    "/datenschutz",
  ];
  const [work, essays] = await Promise.all([getPublishedWork(), getPublishedEssays()]);
  return [
    ...pages.map((p) => ({ url: `${siteConfig.url}${p}` })),
    ...work.map((w) => ({ url: `${siteConfig.url}/work/${w.slug}`, lastModified: w.updated })),
    ...essays.map((e) => ({ url: `${siteConfig.url}/writing/${e.slug}`, lastModified: e.date ?? undefined })),
  ];
}
