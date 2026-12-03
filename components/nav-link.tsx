"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Marks the current section with aria-current, and closes the mobile <details> menu on click. */
export function NavLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={className} onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")}>
      {children}
    </Link>
  );
}
