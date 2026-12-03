"use client";

import { useRef } from "react";
import { MotionConfig, motion, useScroll, useTransform, type Variants } from "motion/react";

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

/** Wraps content with a rail on its left that fills as the content scrolls through view. */
export function ProgressRail({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.7", "end 0.7"] });
  return (
    <div ref={ref} className={`relative ${className}`}>
      <div aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-0.5 rounded-full bg-white/10">
        <motion.div className="h-full w-full origin-top rounded-full bg-sand" style={{ scaleY: scrollYProgress }} />
      </div>
      {children}
    </div>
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
