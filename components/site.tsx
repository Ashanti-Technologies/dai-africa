import Link from "next/link";
import { Suspense } from "react";
import { NavLink } from "@/components/nav-link";
import NextImage from "next/image";
import { Image as SanityNextImage } from "next-sanity/image";
import { PortableText, type PortableTextComponents } from "next-sanity";
import { dataset, projectId } from "@/sanity/env";
import type { Img, Publication, SiteSettings } from "@/lib/sanity";
import {
  NAV,
  PUBLICATION_TYPE_LABEL,
  SITE,
  STATUS_LABEL,
  telHref,
} from "@/lib/site";

export function Container({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>
      {children}
    </div>
  );
}

/**
 * Concentric arcs taken from the logo mark; decorative only.
 * `animated` draws them in on load, then drifts; "scroll" draws them as they scroll into view.
 */
export function Arcs({
  className = "",
  animated = false,
}: {
  className?: string;
  animated?: boolean | "scroll";
}) {
  const cls =
    animated === "scroll"
      ? "arcs-animated arcs-scroll"
      : animated
      ? "arcs-animated"
      : "";
  return (
    <svg
      viewBox="0 0 400 400"
      aria-hidden="true"
      className={`${cls} ${className}`}
      fill="none"
      strokeWidth="22"
    >
      {[70, 120, 170, 220, 270].map((r, i) => (
        <circle
          key={r}
          cx="400"
          cy="400"
          r={r}
          pathLength={1}
          stroke={i < 2 ? "var(--color-sand)" : "var(--color-brand)"}
          opacity={0.9 - i * 0.14}
          style={
            animated === true
              ? { animationDelay: `${0.15 + i * 0.12}s` }
              : undefined
          }
        />
      ))}
    </svg>
  );
}

/**
 * Sanity image with placeholder fallback. Non-team images are placeholders until
 * the regenerated artwork is uploaded in Studio.
 */
export function SanityImage({
  image,
  alt,
  sizes,
  className = "",
  priority,
}: {
  image: Img;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-paper-2 ${className}`}>
      {image?.asset ? (
        <SanityNextImage
          src={image}
          projectId={projectId}
          dataset={dataset}
          alt={image.alt || alt}
          fill
          sizes={sizes}
          preload={priority}
          className="object-cover"
        />
      ) : (
        <NextImage
          src="/placeholder.svg"
          alt=""
          fill
          unoptimized
          className="object-cover"
        />
      )}
    </div>
  );
}

const ptComponents: PortableTextComponents = {
  types: {
    image: ({ value }) => (
      <figure>
        <SanityNextImage
          src={value}
          projectId={projectId}
          dataset={dataset}
          alt={value.alt || ""}
          width={1200}
          sizes="(min-width: 768px) 720px, 100vw"
        />
        {value.caption && <figcaption>{value.caption}</figcaption>}
      </figure>
    ),
  },
  marks: {
    link: ({ value, children }) => {
      const external = /^https?:/.test(value?.href ?? "");
      return (
        <a
          href={value?.href}
          {...(external
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {children}
        </a>
      );
    },
  },
};

export function RichText({
  value,
  className = "",
}: {
  value?: { _type: string; _key: string }[] | null;
  className?: string;
}) {
  if (!value?.length) return null;
  return (
    <div
      className={`prose prose-lg prose-headings:font-heading prose-headings:text-ink prose-a:text-brand-dark prose-a:break-words prose-strong:text-ink ${className}`}
    >
      <PortableText value={value} components={ptComponents} />
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  intro,
}: {
  eyebrow?: string;
  title: string;
  intro?: string | null;
}) {
  return (
    <header className="relative overflow-hidden border-b border-line bg-paper-2">
      <Arcs
        animated
        className="pointer-events-none absolute -right-16 -bottom-24 h-80 w-80 opacity-60 sm:h-[26rem] sm:w-[26rem]"
      />
      <Container className="relative py-16 sm:py-24">
        {eyebrow && <p className="eyebrow rise">{eyebrow}</p>}
        <h1
          style={{ animationDelay: "80ms" }}
          className="rise mt-3 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-ink sm:text-5xl"
        >
          {title}
        </h1>
        {intro && (
          <p
            style={{ animationDelay: "160ms" }}
            className="rise mt-5 max-w-2xl text-lg text-ink-soft sm:text-xl"
          >
            {intro}
          </p>
        )}
      </Container>
    </header>
  );
}

export function JsonLd({ data }: { data: object }) {
  // Escape "<" so content can't close the script tag.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function Citation({
  pub,
  showAbstract = false,
}: {
  pub: Publication;
  showAbstract?: boolean;
}) {
  const status = pub.status && STATUS_LABEL[pub.status];
  return (
    <article className="py-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand-dark">
        {PUBLICATION_TYPE_LABEL[pub.type] ?? pub.type} · {pub.year}
        {status && (
          <span className="ml-2 rounded-full bg-sand/25 px-2 py-0.5 normal-case tracking-normal text-ink">
            {status}
          </span>
        )}
      </p>
      <h3 className="mt-2 font-heading text-lg font-semibold leading-snug text-ink">
        {pub.url ? (
          <a
            href={pub.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-dark hover:underline"
          >
            {pub.title}
          </a>
        ) : (
          pub.title
        )}
      </h3>
      <p className="mt-1 text-ink-soft">
        {pub.authors}
        {pub.venue && (
          <>
            {" "}
            · <em>{pub.venue}</em>
          </>
        )}
      </p>
      {showAbstract && pub.abstract && (
        <details className="group mt-3">
          <summary className="cursor-pointer text-sm font-semibold text-brand-dark">
            Read abstract
          </summary>
          <p className="mt-3 font-serif text-[1.05rem] leading-relaxed whitespace-pre-line text-ink-soft">
            {pub.abstract}
          </p>
        </details>
      )}
      {(pub.url || pub.pdfUrl) && (
        <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold">
          {pub.url && (
            <a
              href={pub.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-dark hover:underline"
            >
              View publication ↗
            </a>
          )}
          {pub.pdfUrl && (
            <a
              href={`${pub.pdfUrl}?dl=`}
              className="text-maroon hover:underline"
            >
              Download PDF
            </a>
          )}
        </div>
      )}
    </article>
  );
}

export function Header() {
  return (
    <header className="site-header sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <Container className="site-header-bar flex h-18 items-center justify-between gap-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3"
          aria-label="DAI-Africa home"
        >
          <NextImage
            src="/brand/mark-transparent.png"
            alt="DAI-Africa — Development Advocacy Initiative – Africa"
            width={42}
            height={46}
            preload
          />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-7 text-[0.95rem] font-medium text-ink">
            {NAV.map((n) => (
              <li key={n.href}>
                <Suspense
                  fallback={
                    <Link
                      href={n.href}
                      className="nav-link hover:text-brand-dark"
                    >
                      {n.label}
                    </Link>
                  }
                >
                  <NavLink
                    href={n.href}
                    className="nav-link hover:text-brand-dark"
                  >
                    {n.label}
                  </NavLink>
                </Suspense>
              </li>
            ))}
            <li>
              <a href="#contact" className="btn btn-primary !py-2">
                Contact us
              </a>
            </li>
          </ul>
        </nav>
        {/* Mobile menu: native <details>, no JS. */}
        <details className="group relative lg:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
            Menu
          </summary>
          <nav
            aria-label="Mobile"
            className="absolute right-0 mt-3 w-64 rounded-2xl border border-line bg-paper p-3 shadow-xl"
          >
            <ul className="flex flex-col">
              {[{ href: "/", label: "Home" }, ...NAV].map((n) => (
                <li key={n.href}>
                  <Suspense
                    fallback={
                      <Link
                        href={n.href}
                        className="block rounded-lg px-3 py-2.5 hover:bg-paper-2"
                      >
                        {n.label}
                      </Link>
                    }
                  >
                    <NavLink
                      href={n.href}
                      className="block rounded-lg px-3 py-2.5 hover:bg-paper-2 aria-[current=page]:bg-paper-2 aria-[current=page]:font-semibold aria-[current=page]:text-brand-dark"
                    >
                      {n.label}
                    </NavLink>
                  </Suspense>
                </li>
              ))}
              <li>
                <a
                  href="#contact"
                  className="block rounded-lg px-3 py-2.5 font-semibold text-brand-dark hover:bg-paper-2"
                >
                  Contact us
                </a>
              </li>
            </ul>
          </nav>
        </details>
      </Container>
    </header>
  );
}

export function Footer({ settings }: { settings: SiteSettings | null }) {
  const email = settings?.email ?? SITE.email;
  const phone = settings?.phone ?? SITE.phone;
  const address = settings?.address ?? SITE.address;
  return (
    <footer id="contact" className="scroll-mt-20 bg-ink text-paper">
      <Container className="grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <NextImage
            src="/brand/logo-horizontal-reversed.png"
            alt="DAI-Africa"
            width={220}
            height={74}
          />
          <p className="mt-6 max-w-sm text-paper/75">{SITE.description}</p>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-sand">
            Contact
          </h2>
          <address className="mt-4 space-y-2 not-italic text-paper/85">
            <p className="whitespace-pre-line">{address}</p>
            <p>
              <a href={`mailto:${email}`} className="hover:text-sand">
                {email}
              </a>
            </p>
            <p>
              <a href={telHref(phone)} className="hover:text-sand">
                {phone}
              </a>
            </p>
          </address>
          {!!settings?.socials?.length && (
            <ul className="mt-4 flex gap-4 text-sm">
              {settings.socials.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="text-paper/85 hover:text-sand"
                  >
                    {s.platform}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <nav aria-label="Footer">
          <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-sand">
            Explore
          </h2>
          <ul className="mt-4 space-y-2 text-paper/85">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-sand">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
      <Container className="flex flex-col gap-2 border-t border-paper/15 py-6 text-sm text-paper/60 sm:flex-row sm:justify-between">
        <p>© DAI-Africa. All rights reserved.</p>
        <p>
          Made with ❤️ by{" "}
          <span className="text-paper/80">Ashanti Technologies</span>
        </p>
      </Container>
    </footer>
  );
}
