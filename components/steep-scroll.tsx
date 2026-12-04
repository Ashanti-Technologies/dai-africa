"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";

type Pillar = { _key: string; letter: string | null; title: string | null; description: string | null };
type Props = { tagline?: string | null; title?: string | null; subtitle?: string | null; pillars: Pillar[] };

const Container = ({ className = "", children }: { className?: string; children: React.ReactNode }) => (
  <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>
);

const ease = [0.22, 1, 0.36, 1] as const;
const QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/** STEEP pillars. Desktop: pinned, scroll steps through one pillar at a time. Elsewhere (and in server HTML): a plain list. */
export function SteepScroll(props: Props) {
  const [cinematic, setCinematic] = useState(false);
  useEffect(() => {
    const mq = matchMedia(QUERY);
    const update = () => setCinematic(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return cinematic ? <Cinematic {...props} /> : <Plain {...props} />;
}

function Intro({ tagline, title, subtitle }: Omit<Props, "pillars">) {
  return (
    <div className="max-w-2xl">
      {tagline && <p className="eyebrow !text-sand">{tagline}</p>}
      <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-4 text-paper/70">{subtitle}</p>}
    </div>
  );
}

const tone = (i: number) => (i % 2 ? "text-sand" : "text-brand");

function Plain({ pillars, ...intro }: Props) {
  return (
    <section className="bg-ink py-20 text-paper sm:py-28">
      <Container>
        <Intro {...intro} />
        <ol className="mt-12 divide-y divide-white/10 border-y border-white/10">
          {pillars.map((p, i) => (
            <li key={p._key} className="grid grid-cols-[4.5rem_1fr] items-center gap-4 py-6 sm:grid-cols-[6rem_1fr]">
              <span aria-hidden="true" className={`font-heading text-6xl font-semibold leading-none sm:text-7xl ${tone(i)}`}>
                {p.letter}
              </span>
              <div>
                <h3 className="font-heading text-xl font-semibold sm:text-2xl">{p.title}</h3>
                {p.description && <p className="mt-1 text-paper/70">{p.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

function Cinematic({ pillars, ...intro }: Props) {
  const ref = useRef<HTMLElement>(null);
  const n = pillars.length;
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(Math.min(n - 1, Math.floor(p * n))));
  const wordScale = useTransform(scrollYProgress, [0, 1], [1.06, 1]);

  return (
    <section ref={ref} className="relative bg-ink text-paper" style={{ height: `${n * 80 + 60}vh` }}>
      <div className="sticky top-0 flex h-dvh flex-col overflow-hidden pt-24 pb-10">
        <Container className="flex h-full flex-col">
          <div className="flex items-start justify-between gap-8">
            <Intro {...intro} />
            <p className="shrink-0 font-heading text-lg tabular-nums text-paper/60">
              <span className="text-paper">0{active + 1}</span> / 0{n}
            </p>
          </div>

          <motion.p aria-hidden="true" style={{ scale: wordScale }} className="mt-auto flex justify-between font-heading text-[min(22vw,34vh)] font-semibold leading-[0.85]">
            {pillars.map((p, i) => (
              <motion.span
                key={p._key}
                className={i === active ? tone(i) : "text-paper"}
                animate={{ opacity: i === active ? 1 : 0.1, y: i === active ? -8 : 0 }}
                transition={{ duration: 0.6, ease }}
              >
                {p.letter}
              </motion.span>
            ))}
          </motion.p>

          <ol className="mt-8 grid min-h-28">
            {pillars.map((p, i) => (
              <motion.li
                key={p._key}
                className="col-start-1 row-start-1 max-w-2xl"
                initial={false}
                animate={i === active ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: i < active ? -16 : 16, filter: "blur(6px)" }}
                transition={{ duration: 0.6, ease }}
              >
                <h3 className="font-heading text-3xl font-semibold sm:text-4xl">{p.title}</h3>
                {p.description && <p className="mt-2 text-lg text-paper/70">{p.description}</p>}
              </motion.li>
            ))}
          </ol>

          <div aria-hidden="true" className="mt-8 h-px w-full bg-white/10">
            <motion.div className="h-full origin-left bg-sand" style={{ scaleX: scrollYProgress }} />
          </div>
        </Container>
      </div>
    </section>
  );
}
