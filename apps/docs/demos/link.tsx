"use client";

import { CubeLineIcon, RightSmallLineIcon } from "@domoai/icons";
import { Link, type LinkColor, type LinkSize } from "@domoai/ui";
import type { ComponentDocs } from "./types";

const SIZES: LinkSize[] = ["xs", "sm", "md", "lg"];
const COLORS: LinkColor[] = ["default", "blue"];

export const linkDocs: ComponentDocs = {
  compare: ["link"],
  preview: () => (
    <div className="flex gap-4">
      <Link href="#">Pricing</Link>
      <Link href="#" color="blue">
        Learn more
      </Link>
    </div>
  ),
  examples: [
    {
      id: "colors",
      title: "颜色",
      description: "default：60% 白，hover 变白；blue：链接蓝，hover 变浅。hover 时字重 400 → 500，没有下划线。",
      code: COLORS.map((c) => `<Link href="/pricing" color="${c}">${c}</Link>`).join("\n"),
      render: () => (
        <>
          {COLORS.map((c) => (
            <Link key={c} href="#" color={c}>
              {c}
            </Link>
          ))}
        </>
      ),
    },
    {
      id: "sizes",
      title: "尺寸",
      description: "xs 10px / sm 12px / md 14px（默认）/ lg 16px 字号；图标 10 / 14 / 16 / 20px。",
      code: SIZES.map((s) => `<Link href="#" size="${s}" startIcon={<CubeLineIcon />} endIcon={<CubeLineIcon />}>Link</Link>`).join("\n"),
      render: () => (
        <>
          {SIZES.map((s) => (
            <Link key={s} href="#" size={s} startIcon={<CubeLineIcon />} endIcon={<CubeLineIcon />}>
              Link
            </Link>
          ))}
        </>
      ),
    },
    {
      id: "icon-only",
      title: "仅图标",
      description: "图标 10 / 14 / 18 / 22px，必须提供 aria-label。",
      code: SIZES.map((s) => `<Link href="#" size="${s}" isIconOnly aria-label="Cube"><CubeLineIcon /></Link>`).join("\n"),
      render: () => (
        <>
          {SIZES.map((s) => (
            <Link key={s} href="#" size={s} isIconOnly aria-label="Cube">
              <CubeLineIcon />
            </Link>
          ))}
        </>
      ),
    },
    {
      id: "disabled",
      title: "禁用",
      description: "50% 透明度（Token：disabled-opacity），不可点击。",
      code: `<Link href="#" isDisabled>Disabled</Link>\n<Link href="#" color="blue" isDisabled>Disabled</Link>`,
      render: () => (
        <>
          <Link href="#" isDisabled>
            Disabled
          </Link>
          <Link href="#" color="blue" isDisabled>
            Disabled
          </Link>
        </>
      ),
    },
    {
      id: "external",
      title: "外链",
      description: "target=\"_blank\" 时 React Aria 自动补 rel=\"noopener noreferrer\"。",
      code: `<Link href="https://www.domoai.app" target="_blank" color="blue" endIcon={<RightSmallLineIcon />}>Visit DomoAI</Link>`,
      render: () => (
        <Link href="https://www.domoai.app" target="_blank" color="blue" endIcon={<RightSmallLineIcon />}>
          Visit DomoAI
        </Link>
      ),
    },
    {
      id: "nextjs",
      title: "Next.js 路由",
      description:
        "在根布局包一层 RouterProvider，之后 Link / BreadcrumbsItem / 带 href 的 Tab 都走客户端路由（不刷新页面）。需要 next/link 的 prefetch 时，用 render 把 <a> 换成 NextLink。",
      code: `// app/providers.tsx
"use client";
import { RouterProvider } from "@domoai/ui";
import { useRouter } from "next/navigation";

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return <RouterProvider navigate={router.push}>{children}</RouterProvider>;
}

// 页面里直接写 href
<Link href="/pricing">Pricing</Link>

// 需要 prefetch：渲染成 next/link
import NextLink from "next/link";
<Link href="/pricing" render={(props) => ("href" in props ? <NextLink {...props} /> : <span {...props} />)}>Pricing</Link>`,
      render: () => (
        <Link href="#" color="blue">
          Pricing
        </Link>
      ),
    },
  ],
};
