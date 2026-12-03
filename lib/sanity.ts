import { cacheLife, cacheTag } from "next/cache";
import { createClient, defineQuery, type ClientReturn, type QueryParams } from "next-sanity";
import { apiVersion, dataset, projectId } from "@/sanity/env";
import type {
  HOME_QUERY_RESULT,
  POST_QUERY_RESULT,
  PROJECT_QUERY_RESULT,
  PUBLICATIONS_QUERY_RESULT,
  SETTINGS_QUERY_RESULT,
  TEAM_QUERY_RESULT,
} from "@/sanity.types";

export const client = createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: "published" });

/**
 * Cached GROQ fetch, typed by TypeGen from the query string (run `pnpm typegen` after changing queries or schema).
 * Tag with every document type the query touches; /api/revalidate expires a type's tag when one is published.
 */
export async function sanityFetch<const Q extends string>(query: Q, params: QueryParams = {}, tags: string[] = []): Promise<ClientReturn<Q, unknown>> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity", ...tags);
  return client.fetch(query, params);
}

// ---------- Queries ----------

const IMG = `{asset, hotspot, crop, alt}`;
const SEO = `seo{title, description, noIndex, image${IMG}}`;
const PUB = `_id, title, authors, year, date, venue, type, status, url, "pdfUrl": pdf.asset->url, abstract`;

export const SETTINGS_QUERY = defineQuery(`*[_id == "siteSettings"][0]{email, phone, address, socials}`);

export const HOME_QUERY = defineQuery(`*[_id == "homePage"][0]{
  heroTitle, heroHighlight, heroSubtitle, heroImage${IMG},
  philosophyLead, philosophyBody,
  focusTagline, focusTitle, focusSubtitle, pillars[]{_key, letter, title, description},
  principlesTagline, principlesTitle, principles[]{_key, title, body, image${IMG}},
  ctaTitle, ctaSubtitle, teamTitle, teamSubtitle, ${SEO}
}`);

export const TOC_QUERY = defineQuery(`*[_id == "theoryOfChangePage"][0]{title, subtitle, image${IMG}, body, ${SEO}}`);

export const TEAM_QUERY = defineQuery(
  `*[_type == "teamMember" && defined(slug.current)] | order(order asc, name asc){_id, name, "slug": slug.current, role, photo${IMG}, bio, publications[]->{${PUB}}}`,
);

export const PROJECTS_QUERY = defineQuery(
  `*[_type == "project" && defined(slug.current)] | order(order asc, title asc){_id, _updatedAt, title, "slug": slug.current, thematicArea, summary, partners, image${IMG}, "noIndex": seo.noIndex}`,
);
export const PROJECT_QUERY = defineQuery(
  `*[_type == "project" && slug.current == $slug][0]{_id, _updatedAt, title, "slug": slug.current, thematicArea, summary, partners, image${IMG}, body, ${SEO}, outputs[]->{${PUB}}}`,
);

export const PUBLICATIONS_QUERY = defineQuery(`*[_type == "publication" && featured == true] | order(year desc, date desc, title asc){${PUB}}`);

// No `publishedAt <= now()` filter: now() would be frozen in the cache. Future posts are scheduled in Studio instead.
export const POSTS_QUERY = defineQuery(
  `*[_type == "post" && defined(slug.current)] | order(publishedAt desc){_id, _updatedAt, title, "slug": slug.current, publishedAt, excerpt, coverImage${IMG}, "noIndex": seo.noIndex}`,
);
export const POST_QUERY = defineQuery(
  `*[_type == "post" && slug.current == $slug][0]{_id, _updatedAt, title, "slug": slug.current, publishedAt, excerpt, coverImage${IMG}, author->{name, role, "slug": slug.current}, body, ${SEO}}`,
);

// ---------- Getters ----------

export const getSettings = () => sanityFetch(SETTINGS_QUERY, {}, ["siteSettings"]);
export const getHome = () => sanityFetch(HOME_QUERY, {}, ["homePage"]);
export const getTheoryOfChange = () => sanityFetch(TOC_QUERY, {}, ["theoryOfChangePage"]);
export const getTeam = () => sanityFetch(TEAM_QUERY, {}, ["teamMember", "publication"]);
export const getProjects = () => sanityFetch(PROJECTS_QUERY, {}, ["project"]);
export const getProject = (slug: string) => sanityFetch(PROJECT_QUERY, { slug }, ["project", "publication"]);
export const getPublications = () => sanityFetch(PUBLICATIONS_QUERY, {}, ["publication"]);
export const getPosts = () => sanityFetch(POSTS_QUERY, {}, ["post"]);
export const getPost = (slug: string) => sanityFetch(POST_QUERY, { slug }, ["post", "teamMember"]);

// ---------- Shared types (derived from TypeGen output) ----------

export type SiteSettings = NonNullable<SETTINGS_QUERY_RESULT>;
export type Publication = PUBLICATIONS_QUERY_RESULT[number];
export type TeamMember = TEAM_QUERY_RESULT[number];
export type Seo = NonNullable<NonNullable<HOME_QUERY_RESULT>["seo"]> | null | undefined;
export type Img = NonNullable<NonNullable<PROJECT_QUERY_RESULT>["image"]> | null | undefined;
export type Post = NonNullable<POST_QUERY_RESULT>;
