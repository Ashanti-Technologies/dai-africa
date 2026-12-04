"use client";

import { createContext, use, useRef } from "react";
import { MotionConfig, motion, useMotionTemplate, useScroll, useTransform, type MotionValue, type Variants } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.6, ease, delay }}
    >
      {children}
    </motion.div>
  );
}

const list: Variants = { show: { transition: { staggerChildren: 0.08 } } };
const item = (x: number, y: number): Variants => ({
  hidden: { opacity: 0, x, y },
  show: { opacity: 1, x: 0, y: 0, transition: { duration: 0.55, ease } },
});

/** Staggered list; children must be <StaggerItem>. `as` keeps list semantics. */
export function Stagger({ children, className, as = "ul" }: { children: React.ReactNode; className?: string; as?: "ul" | "ol" | "div" }) {
  const Tag = motion[as];
  return (
    <Tag className={className} variants={list} initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -10% 0px" }}>
      {children}
    </Tag>
  );
}

export function StaggerItem({ children, className, from = "below", as = "li" }: { children: React.ReactNode; className?: string; from?: "below" | "left"; as?: "li" | "div" }) {
  const Tag = motion[as];
  return (
    <Tag className={className} variants={from === "left" ? item(-12, 0) : item(0, 18)}>
      {children}
    </Tag>
  );
}

/** Drifts its child vertically as it scrolls past. */
export function Parallax({ children, className, distance = 40 }: { children: React.ReactNode; className?: string; distance?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-distance, distance]);
  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="h-full">
        {children}
      </motion.div>
    </div>
  );
}

const StackProgress = createContext<{ progress: MotionValue<number>; total: number } | null>(null);

/** Ordered list of <StackCard>s that pin near the top and pile up as the page scrolls. */
export function Stack({ children, total, className = "" }: { children: React.ReactNode; total: number; className?: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <ol ref={ref} className={className}>
      <StackProgress value={{ progress: scrollYProgress, total }}>{children}</StackProgress>
    </ol>
  );
}

/** Sticks a little lower than the card before it (so earlier cards peek out), then sinks back as later cards cover it. */
export function StackCard({ children, index }: { children: React.ReactNode; index: number }) {
  const { progress, total } = use(StackProgress)!;
  const last = index === total - 1;
  const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - 1 - index) * 0.04]);
  const brightness = useTransform(progress, [index / total, 1], [1, last ? 1 : 0.75]);
  const filter = useMotionTemplate`brightness(${brightness})`;
  // Pinned only where a card fits on screen; short phones get a plain list so no text is covered unread.
  return (
    <motion.li
      style={{ scale, filter, top: `calc(6.5rem + ${index * 1.25}rem)` }}
      className={`origin-top ${last ? "" : "mb-6 lg:mb-[35vh] [@media(min-height:50rem)]:mb-[35vh]"} lg:sticky [@media(min-height:50rem)]:sticky`}>
      {children}
    </motion.li>
  );
}

/** Image scales from 1.08 to 1 as it enters. */
export function ZoomIn({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial={{ scale: 1.08 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, ease }}>
      {children}
    </motion.div>
  );
}
