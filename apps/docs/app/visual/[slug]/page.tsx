import { fixtures } from "@domoai/visual-tests/fixtures";
import { notFound } from "next/navigation";
import { VisualHarness } from "./harness";

export function generateStaticParams() {
  return fixtures.map((f) => ({ slug: f.slug }));
}

/** 视觉比对用页面：按 Figma 组件集坐标渲染每个变体（只给自动化测试使用）。 */
export default async function VisualPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!fixtures.some((f) => f.slug === slug)) notFound();
  return <VisualHarness slug={slug} />;
}
