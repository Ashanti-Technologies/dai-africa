// Single source for the Sanity project. Public values; env vars only to point at another dataset.
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "h2neh85h";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = "2026-12-01";
