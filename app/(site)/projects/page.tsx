import Link from "next/link";
import { Container, JsonLd, PageHeader, SanityImage } from "@/components/site";
import { getProjects } from "@/lib/sanity";
import { slugify, THEMATIC_AREAS } from "@/lib/site";
import { breadcrumbs, pageMetadata } from "@/lib/seo";

const INTRO = "Research and advocacy projects across our thematic areas, with partners in Ghana, across Africa and beyond.";

export const generateMetadata = () => pageMetadata({ title: "Our Projects", description: INTRO, path: "/projects" });

export default async function ProjectsPage() {
  const projects = await getProjects();
  const groups = THEMATIC_AREAS.map((area) => ({ area, items: projects.filter((p) => p.thematicArea === area) })).filter((g) => g.items.length);
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }])} />
      <PageHeader eyebrow="Our Projects" title="Evidence that moves policy" intro={INTRO} />
      <Container className="py-14 sm:py-20">
        <nav aria-label="Thematic areas" className="mb-14 flex flex-wrap gap-2">
          {groups.map((g) => (
            <a key={g.area} href={`#${slugify(g.area)}`} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-brand">
              {g.area} <span className="text-ink-soft">({g.items.length})</span>
            </a>
          ))}
        </nav>
        <div className="space-y-20">
          {groups.map((g) => (
            <section key={g.area} id={slugify(g.area)} aria-labelledby={`${slugify(g.area)}-h`} className="scroll-mt-28">
              <p className="eyebrow">Thematic area</p>
              <h2 id={`${slugify(g.area)}-h`} className="mt-2 font-heading text-3xl font-semibold tracking-tight">{g.area}</h2>
              <ul className="mt-8 grid gap-6 md:grid-cols-2">
                {g.items.map((p) => (
                  <li key={p._id}>
                    <Link href={`/projects/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-1 hover:shadow-lg">
                      <SanityImage image={p.image} alt="" sizes="(min-width: 768px) 560px, 100vw" className="aspect-[16/8]" />
                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="font-heading text-xl font-semibold leading-snug group-hover:text-brand-dark">{p.title}</h3>
                        <p className="mt-3 flex-1 text-ink-soft">{p.summary}</p>
                        {!!p.partners?.length && <p className="mt-4 text-sm text-ink-soft"><span className="font-semibold text-ink">Partners:</span> {p.partners.join(", ")}</p>}
                        <span className="mt-5 text-sm font-semibold text-brand-dark">Read more →</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
