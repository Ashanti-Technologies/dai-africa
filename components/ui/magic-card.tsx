"use client";

// Adapted from Magic UI's MagicCard: a brand-tinted spotlight follows the pointer.
import { motion, useMotionTemplate, useMotionValue } from "motion/react";
import { cn } from "@/lib/utils";

export function MagicCard({ children, className, size = 240 }: { children: React.ReactNode; className?: string; size?: number }) {
  const x = useMotionValue(-size);
  const y = useMotionValue(-size);
  const glow = useMotionTemplate`radial-gradient(${size}px circle at ${x}px ${y}px, color-mix(in oklab, var(--color-brand) 14%, transparent), transparent 100%)`;
  const ring = useMotionTemplate`radial-gradient(${size}px circle at ${x}px ${y}px, var(--color-brand), var(--color-line) 100%)`;

  return (
    <div
      className={cn("group relative isolate overflow-hidden rounded-2xl bg-line p-px", className)}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
      onPointerLeave={() => {
        x.set(-size);
        y.set(-size);
      }}
    >
      <motion.div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: ring }} />
      <div className="relative h-full rounded-[calc(1rem-1px)] bg-white">
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: glow }} />
        <div className="relative h-full">{children}</div>
      </div>
    </div>
  );
}
