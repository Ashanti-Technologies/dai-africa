import { ViewTransition } from "react";
import { MotionProvider } from "@/components/motion";
import { Footer, Header } from "@/components/site";
import { getSettings } from "@/lib/sanity";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  return (
    <MotionProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-paper focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        <ViewTransition default="page">{children}</ViewTransition>
      </main>
      <Footer settings={settings} />
    </MotionProvider>
  );
}
