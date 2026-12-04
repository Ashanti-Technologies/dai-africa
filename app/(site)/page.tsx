import Link from "next/link";
import { Arcs, Citation, Container, JsonLd, RichText, SanityImage } from "@/components/site";
import { getHome, getPublications, getSettings, getTeam } from "@/lib/sanity";
import { pageMetadata } from "@/lib/seo";
import { Parallax, ProgressRail, Reveal, Stagger, StaggerItem, ZoomIn } from "@/components/motion";
import { MagicCard } from "@/components/ui/magic-card";
import { TextReveal } from "@/components/ui/text-reveal";
import { SITE, telHref } from "@/lib/site";

export async function generateMetadata() {
  const home = await getHome();
  return pageMetadata({ title: `${SITE.name} — Africa without poverty`, description: home?.heroSubtitle, path: "/", seo: home?.seo, absoluteTitle: true });
}

export default async function HomePage() {
  const [home, team, pubs, settings] = await Promise.all([getHome(), getTeam(), getPublications(), getSettings()]);
  const email = settings?.email ?? SITE.email;
  const phone = settings?.phone ?? SITE.phone;
  const titleWords = (home?.heroTitle ?? "Africa without").split(" ");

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
            <p className="eyebrow rise">Development Advocacy Initiative – Africa</p>
            <h1 className="mt-4 font-heading text-5xl leading-[1.05] font-bold tracking-tight text-ink sm:text-6xl lg:text-7xl">
              {titleWords.map((w, i) => (
                <span key={i} className="rise inline-block" style={{ animationDelay: `${80 + i * 90}ms` }}>
                  {w}&nbsp;
                </span>
              ))}
              <span className="rise relative inline-block text-brand" style={{ animationDelay: `${80 + titleWords.length * 90}ms` }}>
                {home?.heroHighlight ?? "poverty"}
                <svg aria-hidden="true" viewBox="0 0 200 12" preserveAspectRatio="none" className="draw absolute -bottom-1 left-0 h-3 w-full sm:-bottom-2 sm:h-4">
                  <path d="M3 8.5C55 3.5 130 2.5 197 6.5" pathLength={1} fill="none" stroke="var(--color-sand)" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="rise mt-6 max-w-xl text-lg text-ink-soft sm:text-xl" style={{ animationDelay: "420ms" }}>
              {home?.heroSubtitle ?? SITE.description}
            </p>
            <div className="rise mt-9 flex flex-wrap gap-3" style={{ animationDelay: "540ms" }}>
              <Link href="/theory-of-change" className="btn btn-primary">
                Our Theory of Change
              </Link>
              <Link href="/projects" className="btn btn-ghost">
                View our projects
              </Link>
            </div>
          </div>
          <div className="relative">
            <Arcs animated className="pointer-events-none absolute -right-14 -bottom-14 h-64 w-64 opacity-70 sm:h-80 sm:w-80" />
            <Parallax distance={28}>
              <div className="unveil">
                <SanityImage image={home?.heroImage ?? null} alt="Young Africans at the heart of development" sizes="(min-width: 1024px) 45vw, 100vw" priority className="aspect-[4/3.4] rounded-[2rem] shadow-xl shadow-brand-deep/10" />
              </div>
            </Parallax>
          </div>
        </Container>
      </section>

      {/* Philosophy */}
      {home?.philosophyLead && (
        <section className="border-y border-line bg-paper-2">
          <Container className="py-16 text-center sm:py-20">
            <TextReveal
              text={home.philosophyLead}
              lead={<span className="font-bold text-maroon">Philosophy: </span>}
              className="mx-auto max-w-3xl font-heading text-xl leading-snug font-semibold text-ink sm:text-2xl lg:text-[1.7rem]"
            />
            {!!home.philosophyBody?.length && (
              <details className="smooth-details group mx-auto mt-7 max-w-3xl text-left">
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
            <Reveal className="max-w-3xl">
              {home.focusTagline && <p className="eyebrow">{home.focusTagline}</p>}
              <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{home.focusTitle}</h2>
              {home.focusSubtitle && <p className="mt-5 text-lg text-ink-soft">{home.focusSubtitle}</p>}
            </Reveal>
            <Stagger as="ol" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {home.pillars.map((p) => (
                <StaggerItem key={p._key} className="flex">
                  <MagicCard className="w-full">
                    <div className="flex h-full flex-col p-6">
                      <span
                        aria-hidden="true"
                        className="inline-block origin-bottom-left font-heading text-6xl font-bold transition-transform duration-500 group-hover:scale-110 text-brand"
                      >
                        {p.letter}
                      </span>
                      <h3 className="mt-4 font-heading text-lg font-semibold leading-snug">{p.title}</h3>
                      {p.description && <p className="mt-2 text-ink-soft">{p.description}</p>}
                    </div>
                  </MagicCard>
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </section>
      )}

      {/* Principles */}
      {!!home?.principles?.length && (
        <section className="bg-brand-deep py-20 text-paper sm:py-28">
          <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              {home.principlesTagline && <p className="eyebrow !text-sand">{home.principlesTagline}</p>}
              <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{home.principlesTitle}</h2>
            </div>
            <ProgressRail className="pl-6 sm:pl-8">
              <ol className="space-y-6">
                {home.principles.map((p, i) => (
                  <li key={p._key}>
                    <Reveal className="grid gap-6 rounded-2xl bg-white/5 p-6 ring-1 ring-white/10 sm:grid-cols-[9rem_1fr]">
                      <div className="hidden aspect-square overflow-hidden rounded-xl sm:block">
                        <ZoomIn className="h-full">
                          <SanityImage image={p.image} alt="" sizes="9rem" className="h-full" />
                        </ZoomIn>
                      </div>
                      <div>
                        <p className="font-heading text-sm font-semibold text-sand">0{i + 1}</p>
                        <h3 className="mt-1 font-heading text-xl font-semibold">{p.title}</h3>
                        {p.body && <p className="mt-3 leading-relaxed text-paper/80">{p.body}</p>}
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </ProgressRail>
          </Container>
        </section>
      )}

      {/* Team teaser */}
      {team.length > 0 && (
        <section className="py-20 sm:py-28">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{home?.teamTitle ?? "Meet the Team"}</h2>
                {home?.teamSubtitle && <p className="mt-3 text-lg text-ink-soft">{home.teamSubtitle}</p>}
              </div>
              <Link href="/our-team" className="font-semibold text-brand-dark hover:underline">
                Full team &amp; biographies →
              </Link>
            </div>
            <Stagger className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
              {team.map((m) => (
                <StaggerItem key={m._id}>
                  <Link href={`/our-team#${m.slug}`} className="group block">
                    <div className="relative overflow-hidden rounded-2xl">
                      <SanityImage image={m.photo} alt={m.name} sizes="(min-width: 1024px) 220px, 45vw" className="aspect-[4/5] transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-brand-deep/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    </div>
                    <p className="mt-3 font-heading font-semibold leading-snug transition-colors group-hover:text-brand-dark">{m.name}</p>
                    <p className="text-sm text-ink-soft">{m.role}</p>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </section>
      )}

      {/* Recent publications */}
      {pubs.length > 0 && (
        <section className="border-t border-line bg-paper-2 py-20 sm:py-28">
          <Container className="grid gap-10 lg:grid-cols-[1fr_2fr]">
            <div>
              <p className="eyebrow">Knowledge</p>
              <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">Recent publications</h2>
              <Link href="/publications" className="mt-6 inline-block font-semibold text-brand-dark hover:underline">
                All publications →
              </Link>
            </div>
            <Stagger as="div" className="divide-y divide-line">
              {pubs.slice(0, 3).map((p) => (
                <StaggerItem key={p._id} as="div" from="left">
                  <Citation pub={p} />
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </section>
      )}

      {/* Call to action + contact */}
      <section className="py-20 sm:py-28">
        <Container>
          <Reveal className="relative overflow-clip rounded-[2rem] bg-brand-dark px-8 py-14 text-paper sm:px-14">
            <Arcs animated="scroll" className="pointer-events-none absolute -right-20 -bottom-20 h-80 w-80 opacity-40" />
            <div className="relative max-w-2xl">
              <h2 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{home?.ctaTitle ?? "Work with us on an Africa without poverty"}</h2>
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
          </Reveal>
        </Container>
      </section>
    </>
  );
}
