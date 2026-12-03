import { defineArrayMember, defineField, defineType } from "sanity";
import { ActivityIcon } from "@sanity/icons/Activity";
import { BookIcon } from "@sanity/icons/Book";
import { CogIcon } from "@sanity/icons/Cog";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { HomeIcon } from "@sanity/icons/Home";
import { ProjectsIcon } from "@sanity/icons/Projects";
import { SearchIcon } from "@sanity/icons/Search";
import { UserIcon } from "@sanity/icons/User";
import { THEMATIC_AREAS } from "../lib/site";

const PUBLICATION_TYPES = [
  { title: "Journal article", value: "article" },
  { title: "Working paper", value: "workingPaper" },
  { title: "Policy brief", value: "policyBrief" },
  { title: "Report", value: "report" },
  { title: "Handbook", value: "handbook" },
  { title: "Op-ed / media article", value: "oped" },
];

const PUBLICATION_STATUS = [
  { title: "Published", value: "published" },
  { title: "Forthcoming", value: "forthcoming" },
  { title: "Under review", value: "underReview" },
];

const altField = defineField({
  name: "alt",
  title: "Alt text",
  type: "string",
  description: "Describe the image for screen readers and search engines.",
  validation: (r) => r.required(),
});

/** Image with required alt text (SEO + accessibility). */
const imageField = (name: string, title?: string) =>
  defineField({ name, title, type: "image", options: { hotspot: true }, fields: [altField] });

const slugField = (source = "title") =>
  defineField({ name: "slug", type: "slug", options: { source, maxLength: 96 }, validation: (r) => r.required() });

const seoField = defineField({
  name: "seo",
  title: "SEO",
  type: "seo",
  description: "Optional. Leave empty to use the title and summary.",
  options: { collapsible: true, collapsed: true },
});

const richText = (name = "body", title?: string) =>
  defineField({
    name,
    title,
    type: "array",
    of: [
      defineArrayMember({
        type: "block",
        styles: [
          { title: "Normal", value: "normal" },
          { title: "Heading 2", value: "h2" },
          { title: "Heading 3", value: "h3" },
          { title: "Quote", value: "blockquote" },
        ],
      }),
      defineArrayMember({
        type: "image",
        options: { hotspot: true },
        fields: [altField, defineField({ name: "caption", type: "string" })],
      }),
    ],
  });

const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  icon: SearchIcon,
  fields: [
    defineField({ name: "title", title: "Meta title", type: "string", validation: (r) => r.max(60).warning("Keep under 60 characters") }),
    defineField({ name: "description", title: "Meta description", type: "text", rows: 3, validation: (r) => r.max(160).warning("Keep under 160 characters") }),
    imageField("image", "Social share image (1200×630)"),
    defineField({ name: "noIndex", title: "Hide from search engines", type: "boolean", initialValue: false }),
  ],
});

const publication = defineType({
  name: "publication",
  type: "document",
  icon: BookIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "authors", type: "string", description: "As cited, e.g. “Nkansah, G. B., & Papp, Z.”", validation: (r) => r.required() }),
    defineField({ name: "year", type: "number", validation: (r) => r.required().integer() }),
    defineField({ name: "date", type: "date", description: "Optional exact date (op-eds, reports)." }),
    defineField({ name: "venue", type: "string", description: "Journal, publisher or outlet, with volume/pages if any." }),
    defineField({ name: "type", type: "string", options: { list: PUBLICATION_TYPES }, initialValue: "article", validation: (r) => r.required() }),
    defineField({ name: "status", type: "string", options: { list: PUBLICATION_STATUS, layout: "radio" }, initialValue: "published" }),
    defineField({ name: "url", title: "Link (DOI or web address)", type: "url" }),
    defineField({ name: "pdf", title: "PDF", type: "file", options: { accept: "application/pdf" }, description: "Upload the full document to make it downloadable." }),
    defineField({ name: "abstract", type: "text", rows: 8 }),
    defineField({ name: "featured", title: "Show on Publications page", type: "boolean", initialValue: false }),
  ],
  orderings: [{ title: "Newest", name: "yearDesc", by: [{ field: "year", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "authors", year: "year" }, prepare: ({ title, subtitle, year }) => ({ title, subtitle: `${year} · ${subtitle}` }) },
});

const pubRefs = (name: string, title?: string) =>
  defineField({ name, title, type: "array", of: [defineArrayMember({ type: "reference", to: [{ type: "publication" }] })] });

const teamMember = defineType({
  name: "teamMember",
  title: "Team member",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    slugField("name"),
    defineField({ name: "role", type: "string", validation: (r) => r.required() }),
    imageField("photo"),
    richText("bio", "Biography"),
    pubRefs("publications"),
    defineField({ name: "order", type: "number", description: "Lower numbers appear first." }),
  ],
  orderings: [{ title: "Display order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "role", media: "photo" } },
});

const project = defineType({
  name: "project",
  type: "document",
  icon: ProjectsIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({ name: "thematicArea", title: "Thematic area", type: "string", options: { list: [...THEMATIC_AREAS] }, validation: (r) => r.required() }),
    defineField({ name: "summary", type: "text", rows: 3, description: "One or two sentences for the projects list and search results.", validation: (r) => r.required().max(300) }),
    defineField({ name: "partners", type: "array", of: [defineArrayMember({ type: "string" })] }),
    imageField("image"),
    richText(),
    pubRefs("outputs", "Research outputs"),
    defineField({ name: "order", type: "number", description: "Order within its thematic area." }),
    seoField,
  ],
  preview: { select: { title: "title", subtitle: "thematicArea", media: "image" } },
});

const post = defineType({
  name: "post",
  title: "News & Insights post",
  type: "document",
  icon: DocumentTextIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({
      name: "publishedAt",
      title: "Published",
      type: "datetime",
      description: "Display date. To publish later, use Schedule on the publish button rather than a future date.",
      initialValue: () => new Date().toISOString(),
      validation: (r) => r.required(),
    }),
    defineField({ name: "excerpt", type: "text", rows: 3, validation: (r) => r.required().max(300) }),
    defineField({ name: "author", type: "reference", to: [{ type: "teamMember" }] }),
    imageField("coverImage"),
    richText(),
    seoField,
  ],
  orderings: [{ title: "Newest", name: "dateDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "publishedAt", media: "coverImage" } },
});

const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({ name: "email", type: "string", validation: (r) => r.required().email() }),
    defineField({ name: "phone", type: "string", description: "International format, e.g. +233 24 951 7865", validation: (r) => r.required() }),
    defineField({ name: "address", type: "text", rows: 3 }),
    defineField({
      name: "socials",
      title: "Social links",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "platform", type: "string", options: { list: ["LinkedIn", "X", "Facebook", "Instagram", "YouTube"] }, validation: (r) => r.required() }),
            defineField({ name: "url", title: "URL", type: "url", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "platform", subtitle: "url" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});

const homePage = defineType({
  name: "homePage",
  title: "Home page",
  type: "document",
  icon: HomeIcon,
  groups: [
    { name: "hero", title: "Hero", default: true },
    { name: "philosophy", title: "Philosophy" },
    { name: "focus", title: "STEEP focus" },
    { name: "principles", title: "Principles" },
    { name: "sections", title: "Other sections" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "heroTitle", type: "string", group: "hero", validation: (r) => r.required() }),
    defineField({ name: "heroHighlight", type: "string", group: "hero", description: "Word(s) at the end of the title shown in brand colour." }),
    defineField({ name: "heroSubtitle", type: "text", rows: 2, group: "hero" }),
    { ...imageField("heroImage"), group: "hero" },
    defineField({ name: "philosophyLead", type: "text", rows: 2, group: "philosophy" }),
    { ...richText("philosophyBody", "Philosophy (expanded)"), group: "philosophy" },
    defineField({ name: "focusTagline", type: "string", group: "focus" }),
    defineField({ name: "focusTitle", type: "string", group: "focus" }),
    defineField({ name: "focusSubtitle", type: "text", rows: 3, group: "focus" }),
    defineField({
      name: "pillars",
      type: "array",
      group: "focus",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "letter", type: "string", validation: (r) => r.required().length(1) }),
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "description", type: "string" }),
          ],
          preview: { select: { title: "title", subtitle: "description" } },
        }),
      ],
    }),
    defineField({ name: "principlesTagline", type: "string", group: "principles" }),
    defineField({ name: "principlesTitle", type: "string", group: "principles" }),
    defineField({
      name: "principles",
      type: "array",
      group: "principles",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "body", type: "text", rows: 4 }),
            imageField("image"),
          ],
          preview: { select: { title: "title", media: "image" } },
        }),
      ],
    }),
    defineField({ name: "ctaTitle", title: "Call to action title", type: "string", group: "sections" }),
    defineField({ name: "ctaSubtitle", title: "Call to action text", type: "text", rows: 2, group: "sections" }),
    defineField({ name: "teamTitle", type: "string", group: "sections" }),
    defineField({ name: "teamSubtitle", type: "string", group: "sections" }),
    { ...seoField, group: "seo" },
  ],
  preview: { prepare: () => ({ title: "Home page" }) },
});

const theoryOfChangePage = defineType({
  name: "theoryOfChangePage",
  title: "Theory of Change page",
  type: "document",
  icon: ActivityIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "subtitle", type: "text", rows: 2 }),
    imageField("image", "Header image"),
    richText(),
    seoField,
  ],
  preview: { prepare: () => ({ title: "Theory of Change page" }) },
});

export const schemaTypes = [seo, publication, teamMember, project, post, siteSettings, homePage, theoryOfChangePage];
