import { Citation, Container, JsonLd, PageHeader, RichText, SanityImage } from "@/components/site";
import { getTeam } from "@/lib/sanity";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

const INTRO = "Researchers, advocates and programme specialists working to end poverty across Africa.";

export const generateMetadata = () => pageMetadata({ title: "Our Team", description: `Meet the DAI-Africa team. ${INTRO}`, path: "/our-team" });

export default async function TeamPage() {
  const team = await getTeam();
  const people = team.map((m) => ({
    "@type": "Person",
    name: m.name,
    jobTitle: m.role,
    url: `${SITE.url}/our-team#${m.slug}`,
    worksFor: { "@type": "NGO", name: SITE.name, url: SITE.url },
  }));
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [...people, breadcrumbs([{ name: "Home", path: "/" }, { name: "Our Team", path: "/our-team" }])] }} />
      <PageHeader eyebrow="Our Team" title="The people behind DAI-Africa" intro={INTRO} />
      <Container className="py-14 sm:py-20">
        {/* Jump links */}
        <nav aria-label="Team members" className="mb-14 flex flex-wrap gap-2">
          {team.map((m) => (
            <a key={m._id} href={`#${m.slug}`} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-brand">
              {m.name}
            </a>
          ))}
        </nav>
        <div className="space-y-20">
          {team.map((m) => (
            <article key={m._id} id={m.slug} className="grid scroll-mt-28 gap-10 border-t border-line pt-14 first:border-0 first:pt-0 lg:grid-cols-[18rem_1fr]">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <SanityImage image={m.photo} alt={`Portrait of ${m.name}`} sizes="(min-width: 1024px) 288px, 60vw" className="aspect-[4/5] max-w-72 rounded-2xl" />
                <h2 className="mt-5 font-heading text-2xl font-semibold leading-tight">{m.name}</h2>
                <p className="mt-1 font-semibold text-maroon">{m.role}</p>
              </div>
              <div>
                <RichText value={m.bio} />
                {!!m.publications?.length && (
                  <details className="mt-8 rounded-2xl border border-line bg-white px-6 py-4">
                    <summary className="cursor-pointer font-heading font-semibold">
                      Selected publications ({m.publications.length})
                    </summary>
                    <div className="divide-y divide-line">
                      {m.publications.map((p) => (
                        <Citation key={p._id} pub={p} />
                      ))}
                    </div>
                  </details>
                )}
              </div>
            </article>
          ))}
        </div>
      </Container>
    </>
  );
}
