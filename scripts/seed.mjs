// One-off content migration into Sanity. Safe to re-run: createIfNotExists never overwrites documents edited in Studio.
// Usage (from latest/, after `npx sanity login`): npx sanity exec scripts/seed.mjs --with-user-token
// Validate without uploading: node scripts/seed.mjs --dry-run
// Delete this script and seed-data.mjs once the content is live.
import { createReadStream, existsSync } from "node:fs";
import { basename, join } from "node:path";
import { getCliClient } from "sanity/cli";
import { home, projects, publications, settings, team, theoryOfChange } from "./seed-data.mjs";

const dryRun = process.argv.includes("--dry-run");
// Project/dataset come from sanity.cli.ts; auth from the logged-in CLI user.
const client = dryRun ? null : getCliClient({ apiVersion: "2026-12-01" });

let n = 0;
const key = () => `k${(n++).toString(36)}`;

/** Inline markdown → portable text spans + link markDefs. Supports **bold**, [text](url), bare URLs. */
function spans(text) {
  const children = [];
  const markDefs = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:[^)\s]+)\)|(https?:\/\/[^\s]+[^\s.,;)])/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) children.push({ _type: "span", _key: key(), text: text.slice(last, m.index), marks: [] });
    if (m[1]) children.push({ _type: "span", _key: key(), text: m[1], marks: ["strong"] });
    else {
      const href = m[3] ?? m[4];
      const k = key();
      markDefs.push({ _type: "link", _key: k, href });
      children.push({ _type: "span", _key: key(), text: m[2] ?? href, marks: [k] });
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) children.push({ _type: "span", _key: key(), text: text.slice(last), marks: [] });
  return { children, markDefs };
}

/** Block markdown → portable text. Blocks separated by blank lines; "## ", "### ", "> " and "- " lines. */
export function pt(md) {
  const blocks = [];
  for (const chunk of md.trim().split(/\n\s*\n/)) {
    for (const line of chunk.split("\n").map((l) => l.trim()).filter(Boolean)) {
      const [, h, quote, bullet, rest] = line.match(/^(#{2,3} )?(> )?(- )?(.*)$/);
      blocks.push({
        _type: "block",
        _key: key(),
        style: h ? `h${h.length - 1}` : quote ? "blockquote" : "normal",
        ...(bullet && { listItem: "bullet", level: 1 }),
        ...spans(rest),
      });
    }
  }
  return blocks;
}

const ROOT = join(import.meta.dirname, "..", "..");
async function uploadImage(relPath, alt) {
  if (!existsSync(join(ROOT, relPath))) throw new Error(`Missing image ${relPath}`);
  if (dryRun) return { _type: "image", asset: { _type: "reference", _ref: `dry-${basename(relPath)}` }, alt };
  const asset = await client.assets.upload("image", createReadStream(join(ROOT, relPath)), { filename: basename(relPath) });
  console.log("  uploaded", relPath);
  return { _type: "image", asset: { _type: "reference", _ref: asset._id }, alt };
}

const ref = (id) => ({ _type: "reference", _ref: id, _key: key() });
const slug = (current) => ({ _type: "slug", current });

const docs = [];

docs.push({ _id: "siteSettings", _type: "siteSettings", ...settings });

docs.push({
  _id: "homePage",
  _type: "homePage",
  ...home,
  philosophyBody: pt(home.philosophyBody),
  pillars: home.pillars.map((p) => ({ _key: key(), ...p })),
  principles: home.principles.map((p) => ({ _key: key(), ...p })),
});

docs.push({ _id: "theoryOfChangePage", _type: "theoryOfChangePage", ...theoryOfChange, body: pt(theoryOfChange.body) });

for (const p of publications) {
  const { id, ...rest } = p;
  docs.push({ _id: `pub-${id}`, _type: "publication", ...rest });
}

for (const [i, m] of team.entries()) {
  console.log("team:", m.name);
  docs.push({
    _id: `team-${m.slug}`,
    _type: "teamMember",
    name: m.name,
    slug: slug(m.slug),
    role: m.role,
    order: i + 1,
    photo: await uploadImage(m.photo, `Portrait of ${m.name}`),
    bio: pt(m.bio),
    publications: m.publications.map((id) => ref(`pub-${id}`)),
  });
}

for (const [i, p] of projects.entries()) {
  docs.push({
    _id: `project-${p.slug}`,
    _type: "project",
    title: p.title,
    slug: slug(p.slug),
    thematicArea: p.thematicArea,
    summary: p.summary,
    partners: p.partners,
    order: i + 1,
    body: pt(p.body),
    outputs: (p.outputs ?? []).map((id) => ref(`pub-${id}`)),
  });
}

// Every referenced publication must exist.
const ids = new Set(docs.map((d) => d._id));
for (const d of docs) for (const r of [...(d.publications ?? []), ...(d.outputs ?? [])]) if (!ids.has(r._ref)) throw new Error(`${d._id} → missing ${r._ref}`);

if (dryRun) {
  const blocks = docs.flatMap((d) => [d.body, d.bio, d.philosophyBody].filter(Boolean)).flat();
  const links = blocks.flatMap((b) => b.markDefs).length;
  console.log(`Dry run OK: ${docs.length} documents, ${blocks.length} text blocks, ${links} links.`);
  console.log(JSON.stringify(docs.find((d) => d._id === "theoryOfChangePage").body.slice(-6, -4), null, 1));
  process.exit(0);
}

const tx = client.transaction();
for (const d of docs) tx.createIfNotExists(d);
await tx.commit();
console.log(`Seeded ${docs.length} documents.`);
