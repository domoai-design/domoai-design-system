/**
 * 打包 @domoai/tokens、@domoai/icons、@domoai/ui，输出可直接安装的 .tgz 到 release/。
 * 发布方式：GitHub Releases（.github/workflows/release-packages.yml），不经过 npm。
 * 其他项目用 Release 里的 .tgz 链接安装，例如：
 *   pnpm add https://github.com/domoai-design/domoai-design-system/releases/download/v3.0.0/domoai-ui-3.0.0.tgz
 *
 * 步骤：重新生成 Token / 图标 → tsc 编译 src 到 dist（JS + .d.ts）→ 复制 CSS 和静态资源
 *      → 生成发布用 package.json（@domoai/* 之间的依赖改成同一版本号的 peerDependencies）→ npm pack
 *
 * 为什么 @domoai/* 之间用 peerDependencies 而不是 .tgz 链接：新版 pnpm 默认禁止「依赖的依赖」是下载链接
 * （blockExoticSubdeps），装 ui 会直接报 ERR_PNPM_EXOTIC_SUBDEP。三个包本来就要求业务项目一起安装，
 * 由业务项目直接依赖三个链接、ui 声明 peer 即可，各版本 pnpm / npm 都能装。
 *
 * 运行：node scripts/pack-packages.ts
 * 环境变量：PACKAGES_BASE_URL 覆盖 Release 说明里的 .tgz 链接前缀
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { releases } from "../apps/docs/lib/releases.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "release");
const stageDir = join(outDir, "stage");
const REPO = "domoai-design/domoai-design-system";
const SITE = "https://domoai-design.github.io";

type Manifest = Record<string, unknown> & {
  name: string;
  version: string;
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  publishConfig?: { exports?: unknown; files?: string[] };
};

/** 发布顺序（被依赖的在前） */
const packages = ["tokens", "icons", "ui"] as const;
const manifests = Object.fromEntries(
  packages.map((p) => [p, JSON.parse(readFileSync(join(root, "packages", p, "package.json"), "utf8")) as Manifest]),
) as Record<(typeof packages)[number], Manifest>;

const versions = new Set(packages.map((p) => manifests[p].version));
if (versions.size !== 1) throw new Error(`三个包的 version 必须一致，现在是：${[...versions].join(", ")}`);
const version = manifests.ui.version;
const baseUrl = process.env.PACKAGES_BASE_URL ?? `https://github.com/${REPO}/releases/download/v${version}`;
const tarballName = (name: string) => `${name.replace(/^@/, "").replace("/", "-")}-${version}.tgz`;

const run = (cmd: string, args: string[], cwd: string) => execFileSync(cmd, args, { cwd, stdio: "inherit" });
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

rmSync(outDir, { recursive: true, force: true });
mkdirSync(stageDir, { recursive: true });

for (const p of packages) {
  const pkgDir = join(root, "packages", p);
  const m = manifests[p];
  console.log(`\n== ${m.name}@${version}`);

  // 1. 生成文件（Token CSS / 图标组件 / 文档）+ 编译
  rmSync(join(pkgDir, "dist"), { recursive: true, force: true });
  if (p !== "ui") run("node", ["scripts/build.ts"], pkgDir);
  run(join(root, "node_modules/.bin/tsc"), ["-p", "tsconfig.build.json"], pkgDir);

  // 2. .d.ts 里的相对导入同样改成 .js（tsc 只改写 JS 输出）
  for (const f of walk(join(pkgDir, "dist")).filter((f) => f.endsWith(".d.ts"))) {
    const s = readFileSync(f, "utf8");
    const t = s.replace(/(from\s+["']\.{1,2}\/[^"']+?)\.tsx?(["'])/g, "$1.js$2");
    if (t !== s) writeFileSync(f, t);
  }

  // 3. ui 的组件样式随 JS 一起放进 dist（styles.css 里的相对 @import 与 @source 保持不变）
  if (p === "ui") {
    const src = join(pkgDir, "src");
    // 组件文件都要有 "use client"：react-aria / HeroUI 在 React Server Components 里不能直接运行，
    // 少了它，业务项目在服务端组件里 import { Tag } from "@domoai/ui" 会构建失败
    const missing = walk(src).filter((f) => f.endsWith(".tsx") && !readFileSync(f, "utf8").startsWith('"use client";'));
    if (missing.length) throw new Error(`这些组件文件第一行缺少 "use client"：\n${missing.map((f) => relative(root, f)).join("\n")}`);
    for (const f of walk(src).filter((f) => f.endsWith(".css"))) cpSync(f, join(pkgDir, "dist", relative(src, f)));
  }

  // 4. 发布用 package.json
  const { publishConfig, private: _private, scripts: _scripts, devDependencies: _dev, ...rest } = m;
  const deps = Object.entries(m.dependencies ?? {});
  const dependencies = Object.fromEntries(deps.filter(([, spec]) => !spec.startsWith("workspace:")));
  const peerDependencies = {
    ...Object.fromEntries(deps.filter(([, spec]) => spec.startsWith("workspace:")).map(([dep]) => [dep, version])),
    ...m.peerDependencies,
  };
  const published = {
    ...rest,
    exports: publishConfig?.exports,
    files: publishConfig?.files,
    ...(Object.keys(dependencies).length ? { dependencies } : { dependencies: undefined }),
    ...(Object.keys(peerDependencies).length ? { peerDependencies } : {}),
    homepage: SITE,
    repository: { type: "git", url: `git+https://github.com/${REPO}.git`, directory: `packages/${p}` },
  };
  if (!published.exports || !published.files) throw new Error(`${m.name} 缺少 publishConfig.exports / publishConfig.files`);

  const stage = join(stageDir, p);
  mkdirSync(stage, { recursive: true });
  for (const f of published.files) {
    if (!existsSync(join(pkgDir, f))) throw new Error(`${m.name}: files 中的 ${f} 不存在`);
    cpSync(join(pkgDir, f), join(stage, f), { recursive: true });
  }
  writeFileSync(join(stage, "package.json"), JSON.stringify(published, null, 2) + "\n");
  writeFileSync(
    join(stage, "README.md"),
    `# ${m.name}\n\n${String(m.description ?? "")}\n\nDomoAI Design System 的一部分。安装、接入和全部组件说明见 ${SITE}/docs/usage/ ，给 AI 读的说明见 ${SITE}/llms-full.txt 。\n`,
  );

  // 5. 打包
  run("npm", ["pack", "--pack-destination", outDir, "--loglevel", "error"], stage);
  if (!existsSync(join(outDir, tarballName(m.name)))) throw new Error(`没有生成 ${tarballName(m.name)}`);
}

rmSync(stageDir, { recursive: true, force: true });

// Release 说明（release-packages.yml 用作 GitHub Release 的正文）；更新内容取自 apps/docs/lib/releases.ts
const url = (p: (typeof packages)[number]) => `${baseUrl}/${tarballName(manifests[p].name)}`;
const release = releases.find((r) => r.version === version);
const changeLabels = { added: "新增", changed: "修改", fixed: "修复", removed: "移除" } as const;
const changes = release?.changes
  ? Object.entries(changeLabels)
      .filter(([k]) => release.changes?.[k as keyof typeof changeLabels]?.length)
      .map(([k, label]) => `### ${label}\n\n${release.changes![k as keyof typeof changeLabels]!.map((t) => `- ${t}`).join("\n")}`)
      .join("\n\n")
  : (release?.highlights ?? []).map((t) => `- ${t}`).join("\n");
writeFileSync(
  join(outDir, "NOTES.md"),
  `DomoAI Design System 组件包 v${version}${release ? `（${release.date}）` : ""}。

${changes ? `## 更新内容\n\n${changes}\n\n更新日志：${SITE}/docs/changelog/\n\n` : ""}## 安装

三个包装同一版本：

\`\`\`bash
pnpm add ${url("ui")} \\
  ${url("icons")} \\
  ${url("tokens")}
\`\`\`

接入步骤（Tailwind、样式、字体、根布局）：${SITE}/docs/usage/
给 AI 读的说明：${SITE}/llms-full.txt
`,
);
console.log(`\n已生成（v${version}）：\n${packages.map((p) => `  release/${tarballName(manifests[p].name)}`).join("\n")}`);
