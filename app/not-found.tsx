import Link from "next/link";
import { Container, Footer, Header } from "@/components/site";
import { getSettings } from "@/lib/sanity";

export default async function NotFound() {
  const settings = await getSettings();
  return (
    <>
      <Header />
      <main className="flex-1">
        <Container className="py-28 text-center">
          <p className="eyebrow">404</p>
          <h1 className="mt-3 font-heading text-4xl font-semibold">We couldn’t find that page</h1>
          <p className="mt-4 text-ink-soft">It may have moved. Try our projects or publications instead.</p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/" className="btn btn-primary">Home</Link>
            <Link href="/projects" className="btn btn-ghost">Projects</Link>
          </div>
        </Container>
      </main>
      <Footer settings={settings} />
    </>
  );
}
