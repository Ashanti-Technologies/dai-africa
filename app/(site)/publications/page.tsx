import { Citation, Container, JsonLd, PageHeader } from "@/components/site";
import { getPublications } from "@/lib/sanity";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

const INTRO =
  "DAI-Africa continues to contribute to academic publications, research reports, and handbooks. Since the organisation’s inception in February 2024, the Executive Director and associate researchers continue to contribute to knowledge creation across the STEEP domain.";

export const generateMetadata = () =>
  pageMetadata({ title: "Publications", description: "Academic publications, working papers, research reports and handbooks by DAI-Africa researchers.", path: "/publications" });

export default async function PublicationsPage() {
  const pubs = await getPublications();
  const years = [...new Set(pubs.map((p) => p.year))];
  const ld = pubs.map((p) => ({
    "@type": p.type === "article" ? "ScholarlyArticle" : p.type === "oped" ? "Article" : "Report",
    name: p.title,
    headline: p.title,
    author: p.authors,
    datePublished: p.date ?? String(p.year),
    ...(p.venue && { publisher: p.venue }),
    ...(p.url && { url: p.url, sameAs: p.url }),
    ...(p.pdfUrl && { encoding: { "@type": "MediaObject", contentUrl: p.pdfUrl, encodingFormat: "application/pdf" } }),
    ...(p.abstract && { abstract: p.abstract }),
    sourceOrganization: { "@type": "NGO", name: SITE.name, url: SITE.url },
  }));
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [...ld, breadcrumbs([{ name: "Home", path: "/" }, { name: "Publications", path: "/publications" }])] }} />
      <PageHeader eyebrow="Publications" title="Research, reports & handbooks" intro={INTRO} />
      <Container className="py-14 sm:py-20">
        {years.map((y) => (
          <section key={y} aria-labelledby={`y${y}`} className="grid gap-6 border-t border-line py-10 first:border-0 first:pt-0 lg:grid-cols-[10rem_1fr]">
            <h2 id={`y${y}`} className="font-heading text-4xl font-extrabold text-sand">{y}</h2>
            <div className="divide-y divide-line">
              {pubs.filter((p) => p.year === y).map((p) => (
                <Citation key={p._id} pub={p} showAbstract />
              ))}
            </div>
          </section>
        ))}
        {pubs.length === 0 && <p className="text-ink-soft">Publications will appear here soon.</p>}
      </Container>
    </>
  );
}
