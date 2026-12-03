import { ogCard } from "@/lib/og";
import { getProject } from "@/lib/sanity";

export const alt = "DAI-Africa project";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProject(slug);
  return ogCard({ eyebrow: p?.thematicArea ?? "Project", title: p?.title ?? "Our Projects" });
}
