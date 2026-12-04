import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Citation, Container, JsonLd, RichText, SanityImage } from "@/components/site";
import { getProject, getProjects } from "@/lib/sanity";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import { SITE, slugify } from "@/lib/site";

export async function generateStaticParams() {
  const projects = await getProjects();
  // Must return at least one entry with cacheComponents; the placeholder 404s.
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return {};
  return pageMetadata({ title: p.title, description: p.summary, path: `/projects/${p.slug}`, seo: p.seo, type: "article" });
}

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <Suspense>
      <Project params={params} />
    </Suspense>
  );
}

async function Project({ params }: Pick<PageProps<"/projects/[slug]">, "params">) {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) notFound();
  const path = `/projects/${p.slug}`;
  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ResearchProject",
              name: p.title,
              description: p.summary,
              url: `${SITE.url}${path}`,
              parentOrganization: { "@type": "NGO", name: SITE.name, url: SITE.url },
            },
            breadcrumbs([{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }, { name: p.title, path }]),
          ],
        }}
      />
      <header className="border-b border-line bg-paper-2">
        <Container className="py-14 sm:py-20">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
            <Link href="/projects" className="hover:text-brand-dark">Projects</Link>
            <span className="mx-2">/</span>
            <Link href={`/projects#${slugify(p.thematicArea)}`} className="hover:text-brand-dark">{p.thematicArea}</Link>
          </nav>
          <h1 className="mt-5 max-w-4xl font-heading text-4xl font-semibold tracking-tight sm:text-5xl">{p.title}</h1>
          <p className="mt-5 max-w-3xl text-lg text-ink-soft sm:text-xl">{p.summary}</p>
          {!!p.partners?.length && (
            <p className="mt-6 text-sm">
              <span className="font-semibold uppercase tracking-wider text-maroon">Partners</span>
              <span className="ml-3 text-ink">{p.partners.join(" · ")}</span>
            </p>
          )}
        </Container>
      </header>
      <Container className="py-14 sm:py-20">
        <SanityImage image={p.image} alt="" sizes="(min-width: 1024px) 960px, 100vw" priority className="mx-auto mb-14 aspect-[21/9] max-w-5xl rounded-[2rem]" />
        <RichText value={p.body} className="mx-auto max-w-3xl" />
        {!!p.outputs?.length && (
          <section aria-labelledby="outputs" className="mx-auto mt-16 max-w-3xl rounded-[2rem] border border-line bg-white px-6 py-8 sm:px-10">
            <h2 id="outputs" className="font-heading text-2xl font-semibold">Research outputs</h2>
            <div className="divide-y divide-line">
              {p.outputs.map((o) => (
                <Citation key={o._id} pub={o} showAbstract />
              ))}
            </div>
          </section>
        )}
        <p className="mx-auto mt-14 max-w-3xl">
          <Link href="/projects" className="font-semibold text-brand-dark hover:underline">← All projects</Link>
        </p>
      </Container>
    </article>
  );
}
