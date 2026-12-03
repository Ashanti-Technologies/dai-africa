import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { NextStudio } from "next-sanity/studio";
import config from "@/sanity.config";

export const metadata: Metadata = { title: "Studio", referrer: "same-origin", robots: { index: false, follow: false } };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" } as const;

// The optional catch-all makes this route's metadata depend on params; Studio is
// client-only anyway, so mark it dynamic (see Next "blocking-prerender-metadata-runtime").
async function DynamicMarker() {
  await connection();
  return null;
}

export default function StudioPage() {
  return (
    <>
      <NextStudio config={config} />
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
    </>
  );
}
