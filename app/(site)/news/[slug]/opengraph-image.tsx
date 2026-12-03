import { ogCard } from "@/lib/og";
import { getPost } from "@/lib/sanity";

export const alt = "DAI-Africa News & Insights";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getPost(slug);
  return ogCard({ eyebrow: "News & Insights", title: p?.title ?? "Latest from DAI-Africa" });
}
