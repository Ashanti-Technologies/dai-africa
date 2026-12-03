import type { Metadata } from "next";
import { createImageUrlBuilder } from "@sanity/image-url";
import { dataset, projectId } from "@/sanity/env";
import type { Img, Seo } from "@/lib/sanity";
import { SITE } from "@/lib/site";

const builder = createImageUrlBuilder({ projectId, dataset });

/** Sanity image → 1200×630 share-image URL, honouring the editor's crop and hotspot. */
export function ogImageUrl(img: Img): string | undefined {
  if (!img?.asset) return;
  return builder.image(img).width(1200).height(630).fit("crop").auto("format").url();
}

/**
 * Per-page metadata. Child openGraph replaces the parent's wholesale, so siteName etc. are repeated here.
 * Without an explicit image, the route's opengraph-image.tsx is used.
 */
export function pageMetadata({
  title,
  description,
  path,
  seo,
  type = "website",
  publishedTime,
  absoluteTitle,
}: {
  title: string;
  description?: string | null;
  path: string;
  seo?: Seo;
  type?: "website" | "article";
  publishedTime?: string;
  absoluteTitle?: boolean;
}): Metadata {
  const t = seo?.title || title;
  const d = seo?.description || description || SITE.description;
  const image = ogImageUrl(seo?.image ?? null);
  const images = image ? [{ url: image, width: 1200, height: 630, alt: seo?.image?.alt || t }] : undefined;
  return {
    title: absoluteTitle ? { absolute: t } : t,
    description: d,
    alternates: { canonical: path },
    openGraph: { title: t, description: d, url: path, siteName: SITE.name, locale: "en_GB", type, publishedTime, ...(images && { images }) },
    twitter: { card: "summary_large_image", title: t, description: d, ...(images && { images }) },
    ...(seo?.noIndex && { robots: { index: false, follow: true } }),
  };
}

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE.url}${it.path}` })),
});
