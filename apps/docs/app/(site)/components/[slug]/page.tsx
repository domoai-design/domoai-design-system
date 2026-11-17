import { notFound } from "next/navigation";
import { allItems } from "../../../../lib/catalog";
import { ComponentDoc } from "./component-doc";

export function generateStaticParams() {
  return allItems.map((i) => ({ slug: i.slug }));
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!allItems.some((i) => i.slug === slug)) notFound();
  return <ComponentDoc slug={slug} />;
}
