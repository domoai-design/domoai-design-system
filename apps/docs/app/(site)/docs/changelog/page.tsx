import { Link, Tag } from "@domoai/ui";
import type { Metadata } from "next";
import { IS_SNAPSHOT, SITE_ROOT } from "../../../../lib/base-path";
import { CURRENT_MINOR, minorOf, releases, snapshotPath, versionLabel, type ReleaseChanges } from "../../../../lib/releases";
import { H2, P, PageHeader } from "../../../../site/prose";

export const metadata: Metadata = { title: "更新日志 · DomoAI Design System" };

const groups: { key: keyof ReleaseChanges; label: string }[] = [
  { key: "added", label: "新增" },
  { key: "changed", label: "修改" },
  { key: "fixed", label: "修复" },
  { key: "removed", label: "移除" },
];

function List({ items }: { items: string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-1 pl-5 typo-body-14-400 text-foreground-secondary">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export default function ChangelogPage() {
  return (
    <>
      <PageHeader title="更新日志" description="每次发版的改动。点左上角的版本号可以切换到旧版本的网站，旧版本的组件、Token 和安装命令都保持当时的样子。" />
      {releases.map((r, i) => {
        const minor = minorOf(r.version);
        // 当前这份网站之外的两位版本号，提供跳到对应版本网站的链接
        const otherSite = minor !== CURRENT_MINOR;
        const filled = groups.filter((g) => r.changes?.[g.key]?.length);
        return (
          <section key={r.version} className="flex flex-col gap-3">
            <H2 id={`v${r.version.replaceAll(".", "-")}`} toc={`v${r.version}`}>
              <span className="flex flex-wrap items-center gap-3">
                v{r.version}
                {i === 0 && !IS_SNAPSHOT ? (
                  <Tag size="sm" variant="soft" color="accent">
                    最新
                  </Tag>
                ) : null}
              </span>
            </H2>
            <p className="typo-body-12-400 text-foreground-tertiary">
              {r.date} · DS {versionLabel(r.version)}
              {otherSite ? (
                <>
                  {" · "}
                  <Link color="blue" href={`${SITE_ROOT}${snapshotPath(minor)}`}>
                    查看 DS {versionLabel(r.version)} 的网站
                  </Link>
                </>
              ) : null}
            </p>
            {filled.length ? (
              filled.map((g) => (
                <div key={g.key} className="flex flex-col gap-1">
                  <P>
                    <span className="typo-body-14-500 text-foreground">{g.label}</span>
                  </P>
                  <List items={r.changes![g.key]!} />
                </div>
              ))
            ) : (
              <List items={r.highlights} />
            )}
          </section>
        );
      })}
    </>
  );
}
