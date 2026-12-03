import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { getPosts, getProjects } from "@/lib/sanity";
import { NAV, SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity", "project", "post");
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
  return [
    { url: SITE.url, priority: 1 },
    ...NAV.map((n) => ({ url: `${SITE.url}${n.href}`, priority: 0.8 })),
    ...projects.filter((p) => !p.noIndex).map((p) => ({ url: `${SITE.url}/projects/${p.slug}`, lastModified: p._updatedAt, priority: 0.7 })),
    ...posts.filter((p) => !p.noIndex).map((p) => ({ url: `${SITE.url}/news/${p.slug}`, lastModified: p._updatedAt, priority: 0.6 })),
  ];
}
