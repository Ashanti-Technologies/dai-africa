import { cacheLife, cacheTag } from "next/cache";
import { getPosts } from "@/lib/sanity";
import { SITE } from "@/lib/site";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function feed() {
  "use cache";
  cacheLife("max");
  cacheTag("post");
  const items = (await getPosts())
    .map((p) => {
      const url = `${SITE.url}/news/${p.slug}`;
      return `<item><title>${esc(p.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate><description>${esc(p.excerpt)}</description></item>`;
    })
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>DAI-Africa News &amp; Insights</title><link>${SITE.url}/news</link><description>${esc(SITE.description)}</description><language>en-gb</language>${items}</channel></rss>`;
}

export async function GET() {
  return new Response(await feed(), { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
