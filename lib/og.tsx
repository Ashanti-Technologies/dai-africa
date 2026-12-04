import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** Branded 1200×630 share card: logo mark, eyebrow, title, concentric arcs. */
export async function ogCard({ eyebrow, title }: { eyebrow: string; title: string }) {
  const [mark, wordmark, display, sans] = await Promise.all([
    readFile(join(process.cwd(), "public/brand/mark.png"), "base64").then((b) => `data:image/png;base64,${b}`),
    readFile(join(process.cwd(), "assets/fonts/Montserrat-ExtraBold.ttf")),
    readFile(join(process.cwd(), "assets/fonts/Fraunces-SemiBold.ttf")),
    readFile(join(process.cwd(), "assets/fonts/InstrumentSans-SemiBold.ttf")),
  ]);
  const size = title.length > 90 ? 52 : title.length > 50 ? 62 : 76;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#fbf8f2", fontFamily: "Instrument Sans", position: "relative", padding: 72, flexDirection: "column", justifyContent: "space-between" }}>
        <svg width="560" height="560" viewBox="0 0 400 400" style={{ position: "absolute", right: -60, bottom: -60 }}>
          {[70, 120, 170, 220, 270].map((r, i) => (
            <circle key={r} cx="400" cy="400" r={r} fill="none" strokeWidth="22" stroke={i < 2 ? "#c4a26b" : "#4f915a"} opacity={0.85 - i * 0.14} />
          ))}
        </svg>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mark} width={84} height={84} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontFamily: "Montserrat", fontSize: 34, fontWeight: 800, color: "#2f6b3a", letterSpacing: 1 }}>DAI-AFRICA</span>
            <span style={{ fontSize: 20, fontWeight: 600, color: "#4a5550" }}>Development Advocacy Initiative – Africa</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 900 }}>
          <span style={{ fontSize: 24, fontWeight: 600, color: "#8f2339", textTransform: "uppercase", letterSpacing: 4 }}>{eyebrow}</span>
          <span style={{ fontFamily: "Fraunces", fontSize: size, fontWeight: 600, color: "#1c2620", lineHeight: 1.08, marginTop: 16 }}>{title}</span>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Montserrat", data: wordmark, weight: 800, style: "normal" },
        { name: "Fraunces", data: display, weight: 600, style: "normal" },
        { name: "Instrument Sans", data: sans, weight: 600, style: "normal" },
      ],
    },
  );
}
