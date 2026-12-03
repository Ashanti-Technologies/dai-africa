# DAI-Africa website

Next.js 16 (App Router, Cache Components) + Sanity CMS. Studio is embedded at `/studio`.

## Setup

1. Create a Sanity project at sanity.io/manage (dataset `production`). Under **API → CORS origins** add `http://localhost:3000` and the production URL with *Allow credentials*.
2. `cp .env.example .env.local` and fill in the values.
3. `pnpm install && pnpm dev` → site on :3000, CMS on `/studio`.

## Content migration (one-off)

`npx sanity login` once, then `npx sanity exec scripts/seed.mjs --with-user-token` loads Home, Theory of Change, team, projects and publications
(from `../content` and `../old-website`). `node scripts/seed.mjs --dry-run` validates without uploading. Delete `scripts/` once content is live.

## Publishing / cache

Pages are fully static and cached per document type. Add a Sanity webhook
(**API → Webhooks**): URL `https://<site>/api/revalidate`, trigger on create/update/delete,
projection `{_type}`, secret = `SANITY_REVALIDATE_SECRET`. Publishing in Studio then refreshes the site.

## Where things live

- `sanity/schema.ts` — content model · `sanity.config.ts` — Studio
- `lib/sanity.ts` — queries + cached fetch (types from `sanity.types.ts`; run `pnpm typegen` after changing schema or queries) · `lib/seo.ts`, `lib/og.tsx` — metadata & share images
- `components/site.tsx` — shared UI · `app/(site)/` — pages

Sanity data is cached across builds in `.next/cache` (and in Vercel's data cache). Publishing goes through the webhook,
so that's normally invisible. If you switch project/dataset, delete `.next/cache` locally, or redeploy on Vercel
without the build cache.
