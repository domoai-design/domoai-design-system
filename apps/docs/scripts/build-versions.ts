/**
 * 生成 public/versions.json（版本切换菜单和更新提示读取），并检查版本号是否一致：
 * lib/releases.ts 最新一条的 version 必须等于 packages/{tokens,icons,ui}/package.json 的 version。
 * 运行：node scripts/build-versions.ts（docs 的 build 脚本会先运行它）
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildManifest, CURRENT_RELEASE, releases } from "../lib/releases.ts";

const docsRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(docsRoot, "../..");

const mismatched = ["tokens", "icons", "ui"]
  .map((p) => [p, JSON.parse(readFileSync(join(repo, "packages", p, "package.json"), "utf8")).version as string] as const)
  .filter(([, v]) => v !== CURRENT_RELEASE.version);
if (mismatched.length) {
  throw new Error(
    `版本号不一致：apps/docs/lib/releases.ts 最新一条是 ${CURRENT_RELEASE.version}，但 ${mismatched
      .map(([p, v]) => `packages/${p} 是 ${v}`)
      .join("、")}。发版时两处要一起改。`,
  );
}

const seen = new Set<string>();
for (const r of releases) {
  if (!/^\d+\.\d+\.\d+$/.test(r.version)) throw new Error(`releases.ts：版本号格式应为 x.y.z，现在是 ${r.version}`);
  if (seen.has(r.version)) throw new Error(`releases.ts：版本 ${r.version} 重复`);
  seen.add(r.version);
}

const manifest = buildManifest();
writeFileSync(join(docsRoot, "public/versions.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`versions: ${manifest.versions.map((v) => `${v.label}(${v.version}) → ${v.path}`).join(", ")}`);
