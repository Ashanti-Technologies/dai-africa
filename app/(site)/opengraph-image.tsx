import { ogCard } from "@/lib/og";

export const alt = "DAI-Africa — Africa without poverty";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogCard({ eyebrow: "Development Advocacy Initiative", title: "Africa without poverty" });
}
