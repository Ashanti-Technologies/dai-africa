import Link from "next/link";
import { Container, JsonLd, PageHeader, SanityImage } from "@/components/site";
import { getPosts } from "@/lib/sanity";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/site";

const INTRO = "Updates, commentary and analysis from DAI-Africa on development, policy and advocacy across Africa.";

export const generateMetadata = () => pageMetadata({ title: "News & Insights", description: INTRO, path: "/news" });

export default async function NewsPage() {
  const posts = await getPosts();
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "News & Insights", path: "/news" }])} />
      <PageHeader eyebrow="News & Insights" title="Latest from DAI-Africa" intro={INTRO} />
      <Container className="py-14 sm:py-20">
        {posts.length === 0 ? (
          <p className="text-lg text-ink-soft">No posts yet — check back soon.</p>
        ) : (
          <ul className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <li key={p._id}>
                <Link href={`/news/${p.slug}`} className="group flex h-full flex-col">
                  <SanityImage image={p.coverImage} alt="" sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw" className="aspect-[3/2] rounded-2xl" />
                  <time dateTime={p.publishedAt} className="mt-4 text-sm font-semibold text-maroon">{formatDate(p.publishedAt)}</time>
                  <h2 className="mt-2 font-heading text-xl font-semibold leading-snug group-hover:text-brand-dark">{p.title}</h2>
                  <p className="mt-2 text-ink-soft">{p.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}
