import Link from "next/link";
import { Arcs, Citation, Container, JsonLd, RichText, SanityImage } from "@/components/site";
import { getHome, getPublications, getSettings, getTeam } from "@/lib/sanity";
import { pageMetadata } from "@/lib/seo";
import { SITE, telHref } from "@/lib/site";

export async function generateMetadata() {
  const home = await getHome();
  return pageMetadata({ title: `${SITE.name} — Africa without poverty`, description: home?.heroSubtitle, path: "/", seo: home?.seo, absoluteTitle: true });
}

export default async function HomePage() {
  const [home, team, pubs, settings] = await Promise.all([getHome(), getTeam(), getPublications(), getSettings()]);
  const email = settings?.email ?? SITE.email;
  const phone = settings?.phone ?? SITE.phone;

  const org = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: SITE.name,
    alternateName: SITE.legalName,
    url: SITE.url,
    logo: `${SITE.url}/brand/mark.png`,
    description: SITE.description,
    email,
    telephone: phone,
    address: { "@type": "PostalAddress", streetAddress: "No. 12 Kojotso Street, Odorkor – Official Town", addressLocality: "Accra", addressCountry: "GH" },
    sameAs: settings?.socials?.map((s) => s.url),
  };

  return (
    <>
      <JsonLd data={org} />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <Container className="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="eyebrow">Development Advocacy Initiative – Africa</p>
            <h1 className="mt-4 font-heading text-5xl leading-[1.05] font-extrabold tracking-tight text-ink sm:text-6xl lg:text-7xl">
              {home?.heroTitle ?? "Africa without"} <span className="text-brand">{home?.heroHighlight ?? "poverty"}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ink-soft sm:text-xl">{home?.heroSubtitle ?? SITE.description}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/theory-of-change" className="btn btn-primary">
                Our Theory of Change
              </Link>
              <Link href="/projects" className="btn btn-ghost">
                View our projects
              </Link>
            </div>
          </div>
          <div className="relative">
            <SanityImage image={home?.heroImage ?? null} alt="Young Africans at the heart of development" sizes="(min-width: 1024px) 45vw, 100vw" priority className="aspect-[4/3.4] rounded-[2rem] shadow-xl shadow-brand-deep/10" />
          </div>
        </Container>
      </section>

      {/* Philosophy */}
      {home?.philosophyLead && (
        <section className="border-y border-line bg-paper-2">
          <Container className="py-12 text-center">
            <p className="mx-auto max-w-3xl font-heading text-lg font-medium text-ink sm:text-xl">
              <span className="font-bold text-maroon">Philosophy: </span>
              {home.philosophyLead}
            </p>
            {!!home.philosophyBody?.length && (
              <details className="group mx-auto mt-5 max-w-3xl text-left">
                <summary className="mx-auto w-fit cursor-pointer list-none rounded-full border border-ink/20 px-5 py-2 text-sm font-semibold hover:border-ink/50 [&::-webkit-details-marker]:hidden">
                  <span className="group-open:hidden">Read more</span>
                  <span className="hidden group-open:inline">Read less</span>
                </summary>
                <RichText value={home.philosophyBody} className="mt-6 italic" />
              </details>
            )}
          </Container>
        </section>
      )}

      {/* STEEP */}
      {!!home?.pillars?.length && (
        <section className="py-20 sm:py-28">
          <Container>
            <div className="max-w-3xl">
              {home.focusTagline && <p className="eyebrow">{home.focusTagline}</p>}
              <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight sm:text-4xl">{home.focusTitle}</h2>
              {home.focusSubtitle && <p className="mt-5 text-lg text-ink-soft">{home.focusSubtitle}</p>}
            </div>
            <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {home.pillars.map((p, i) => (
                <li key={p._key} className="group relative flex flex-col rounded-2xl border border-line bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
                  <span aria-hidden="true" className={`font-heading text-6xl font-extrabold ${i % 2 ? "text-sand" : "text-brand"}`}>
                    {p.letter}
                  </span>
                  <h3 className="mt-4 font-heading text-lg font-bold leading-snug">{p.title}</h3>
                  {p.description && <p className="mt-2 text-ink-soft">{p.description}</p>}
                </li>
              ))}
            </ol>
          </Container>
        </section>
      )}

      {/* Principles */}
      {!!home?.principles?.length && (
        <section className="bg-brand-deep py-20 text-paper sm:py-28">
          <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              {home.principlesTagline && <p className="eyebrow !text-sand">{home.principlesTagline}</p>}
              <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight sm:text-4xl">{home.principlesTitle}</h2>
            </div>
            <ol className="space-y-6">
              {home.principles.map((p, i) => (
                <li key={p._key} className="grid gap-6 rounded-2xl bg-white/5 p-6 ring-1 ring-white/10 sm:grid-cols-[9rem_1fr]">
                  <SanityImage image={p.image} alt="" sizes="9rem" className="hidden aspect-square rounded-xl sm:block" />
                  <div>
                    <p className="font-heading text-sm font-semibold text-sand">0{i + 1}</p>
                    <h3 className="mt-1 font-heading text-xl font-bold">{p.title}</h3>
                    {p.body && <p className="mt-3 leading-relaxed text-paper/80">{p.body}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </Container>
        </section>
      )}

      {/* Team teaser */}
      {team.length > 0 && (
        <section className="py-20 sm:py-28">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">{home?.teamTitle ?? "Meet the Team"}</h2>
                {home?.teamSubtitle && <p className="mt-3 text-lg text-ink-soft">{home.teamSubtitle}</p>}
              </div>
              <Link href="/our-team" className="font-semibold text-brand-dark hover:underline">
                Full team &amp; biographies →
              </Link>
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
              {team.map((m) => (
                <li key={m._id}>
                  <Link href={`/our-team#${m.slug}`} className="group block">
                    <SanityImage image={m.photo} alt={m.name} sizes="(min-width: 1024px) 220px, 45vw" className="aspect-[4/5] rounded-2xl" />
                    <p className="mt-3 font-heading font-bold leading-snug group-hover:text-brand-dark">{m.name}</p>
                    <p className="text-sm text-ink-soft">{m.role}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* Recent publications */}
      {pubs.length > 0 && (
        <section className="border-t border-line bg-paper-2 py-20 sm:py-28">
          <Container className="grid gap-10 lg:grid-cols-[1fr_2fr]">
            <div>
              <p className="eyebrow">Knowledge</p>
              <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight sm:text-4xl">Recent publications</h2>
              <Link href="/publications" className="mt-6 inline-block font-semibold text-brand-dark hover:underline">
                All publications →
              </Link>
            </div>
            <div className="divide-y divide-line">
              {pubs.slice(0, 3).map((p) => (
                <Citation key={p._id} pub={p} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Call to action + contact */}
      <section className="py-20 sm:py-28">
        <Container>
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-dark px-8 py-14 text-paper sm:px-14">
            <Arcs className="pointer-events-none absolute -right-20 -bottom-20 h-80 w-80 opacity-40" />
            <div className="relative max-w-2xl">
              <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">{home?.ctaTitle ?? "Ready to make a difference?"}</h2>
              {home?.ctaSubtitle && <p className="mt-4 text-lg text-paper/85">{home.ctaSubtitle}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/projects" className="btn bg-paper text-brand-deep hover:bg-white">
                  View our projects
                </Link>
                <a href={`mailto:${email}`} className="btn border border-paper/40 hover:border-paper">
                  {email}
                </a>
                <a href={telHref(phone)} className="btn border border-paper/40 hover:border-paper">
                  {phone}
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
