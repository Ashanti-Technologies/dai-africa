import type { Metadata, Viewport } from "next";
import { Montserrat, Source_Serif_4 } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });
const sourceSerif = Source_Serif_4({ variable: "--font-source-serif", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — Africa without poverty`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  alternates: { canonical: "/", types: { "application/rss+xml": [{ url: "/news/feed.xml", title: "DAI-Africa News & Insights" }] } },
  openGraph: { type: "website", siteName: SITE.name, locale: "en_GB", url: "/" },
  twitter: { card: "summary_large_image" },
  verification: { google: "orcPxI47GSa-cRvY11tUe6iGg2IO_RPvnA1q95iEM3M" },
};

export const viewport: Viewport = { themeColor: "#2f6b3a" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${montserrat.variable} ${sourceSerif.variable}`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
