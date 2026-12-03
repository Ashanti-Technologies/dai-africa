"use client";

// Adapted from Magic UI's TextReveal: words light up as the passage scrolls through view.
// No sticky 200vh track; the text reads at its natural height.
import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

export function TextReveal({ text, lead, className = "" }: { text: string; lead?: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.5"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={className}>
      {lead}
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  );
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{children}</motion.span>{" "}
    </>
  );
}
