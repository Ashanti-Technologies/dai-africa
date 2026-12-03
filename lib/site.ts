export const SITE = {
  name: "DAI-Africa",
  legalName: "Development Advocacy Initiative – Africa",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://dai-africa.org",
  description:
    "Empowering the future of Africa by addressing poverty: Unveiling Bottlenecks, Crafting Solutions.",
  // Fallbacks used until Site settings are filled in Sanity.
  email: "info@dai-africa.org",
  phone: "+233 24 951 7865",
  address: "No. 12 Kojotso Street, Odorkor – Official Town, Accra, Ghana",
};

export const THEMATIC_AREAS = [
  "Population & Reproductive Health",
  "Democratic Politics",
  "Artificial Intelligence",
  "Economic Empowerment",
  "Gender & Development",
  "Environment & Climate Change",
] as const;

export const NAV = [
  { href: "/our-team", label: "Our Team" },
  { href: "/projects", label: "Projects" },
  { href: "/publications", label: "Publications" },
  { href: "/news", label: "News & Insights" },
  { href: "/theory-of-change", label: "Theory of Change" },
];

export const PUBLICATION_TYPE_LABEL: Record<string, string> = {
  article: "Journal article",
  workingPaper: "Working paper",
  policyBrief: "Policy brief",
  report: "Report",
  handbook: "Handbook",
  oped: "Op-ed",
};

export const STATUS_LABEL: Record<string, string> = { forthcoming: "Forthcoming", underReview: "Under review" };

export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** Turn a list of strings into a URL-safe slug (for anchors). */
export const slugify = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
