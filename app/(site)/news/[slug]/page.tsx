import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container, JsonLd, RichText, SanityImage } from "@/components/site";
import { getPost, getPosts } from "@/lib/sanity";
import { breadcrumbs, ogImageUrl, pageMetadata } from "@/lib/seo";
import { formatDate, SITE } from "@/lib/site";

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/news/[slug]">) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return {};
  return pageMetadata({ title: p.title, description: p.excerpt, path: `/news/${p.slug}`, seo: p.seo, type: "article", publishedTime: p.publishedAt });
}

export default function PostPage({ params }: PageProps<"/news/[slug]">) {
  return (
    <Suspense>
      <Post params={params} />
    </Suspense>
  );
}

async function Post({ params }: Pick<PageProps<"/news/[slug]">, "params">) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) notFound();
  const path = `/news/${p.slug}`;
  const image = ogImageUrl(p.seo?.image ?? p.coverImage) ?? `${SITE.url}${path}/opengraph-image`;
  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              headline: p.title,
              description: p.excerpt,
              datePublished: p.publishedAt,
              dateModified: p._updatedAt,
              image,
              mainEntityOfPage: `${SITE.url}${path}`,
              author: p.author ? { "@type": "Person", name: p.author.name, url: `${SITE.url}/our-team#${p.author.slug}` } : { "@type": "Organization", name: SITE.name },
              publisher: { "@type": "NGO", name: SITE.name, logo: { "@type": "ImageObject", url: `${SITE.url}/brand/mark.png` } },
            },
            breadcrumbs([{ name: "Home", path: "/" }, { name: "News & Insights", path: "/news" }, { name: p.title, path }]),
          ],
        }}
      />
      <Container className="max-w-3xl py-14 sm:py-20">
        <Link href="/news" className="text-sm font-semibold text-brand-dark hover:underline">← News & Insights</Link>
        <h1 className="mt-6 font-heading text-4xl font-semibold tracking-tight sm:text-5xl">{p.title}</h1>
        <p className="mt-5 text-ink-soft">
          <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>
          {p.author && <> · {p.author.name}, {p.author.role}</>}
        </p>
      </Container>
      <Container className="pb-20">
        {p.coverImage?.asset && <SanityImage image={p.coverImage} alt="" sizes="(min-width: 1024px) 1024px, 100vw" priority className="mx-auto mb-14 aspect-[16/8] max-w-5xl rounded-[2rem]" />}
        <RichText value={p.body} className="mx-auto max-w-3xl" />
      </Container>
    </article>
  );
}
