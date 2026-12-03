import { Container, JsonLd, PageHeader, RichText, SanityImage } from "@/components/site";
import { getTheoryOfChange } from "@/lib/sanity";
import { breadcrumbs, pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const page = await getTheoryOfChange();
  return pageMetadata({
    title: page?.title ?? "Our Theory of Change",
    description: page?.subtitle,
    path: "/theory-of-change",
    seo: page?.seo,
  });
}

export default async function TheoryOfChangePage() {
  const page = await getTheoryOfChange();
  const title = page?.title ?? "Our Theory of Change";
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: title, path: "/theory-of-change" }])} />
      <PageHeader eyebrow="How we work" title={title} intro={page?.subtitle} />
      <Container className="py-14 sm:py-20">
        {page?.image?.asset && (
          <SanityImage image={page.image} alt="" sizes="(min-width: 1024px) 960px, 100vw" className="mx-auto mb-14 aspect-[21/9] max-w-5xl rounded-[2rem]" />
        )}
        <RichText value={page?.body} className="mx-auto max-w-3xl" />
      </Container>
    </>
  );
}
