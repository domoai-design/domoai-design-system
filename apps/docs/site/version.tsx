"use client";

/**
 * 版本切换、更新提示、旧版本提示条。
 *
 * - 线上最新版在根路径 /，每个版本另存一份快照在 /v/<x.y>/（构建时设置 NEXT_PUBLIC_BASE_PATH=/v/<x.y>）。
 * - 版本列表读根路径的 /versions.json（scripts/build-versions.ts 生成）。旧快照也读这个文件，所以能知道之后发布的新版本。
 * - 更新提示：浏览器记住看过的版本（localStorage），网站版本比它新时在版本按钮上显示红点和更新要点气泡。
 *   第一次访问网站的人只记录版本，不弹提示。
 */
import { DownSmallLineIcon } from "@domoai/icons";
import {
  AnnouncementBanner,
  Badge,
  BadgeAnchor,
  Button,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  Popover,
  PopoverContent,
  Tag,
} from "@domoai/ui";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BASE_PATH, DOCS_COMMIT, IS_SNAPSHOT, IS_STAGING, SITE_ROOT } from "../lib/base-path";
import {
  buildManifest,
  compareMinor,
  CURRENT_MINOR,
  CURRENT_RELEASE,
  versionLabel,
  type SiteVersion,
  type VersionsManifest,
} from "../lib/releases";

const SEEN_KEY = "domoai-ds:seen-version";
const CURRENT_LABEL = versionLabel(CURRENT_RELEASE.version);

let manifestRequest: Promise<VersionsManifest> | null = null;
/** 读取 /versions.json（同一页面里的几个版本按钮共用一次请求）；读取失败时用本次构建自带的版本记录 */
function loadManifest() {
  manifestRequest ??= fetch(`${SITE_ROOT}/versions.json`, { cache: "no-cache" })
    .then((r) =>
      r.ok ? (r.json() as Promise<VersionsManifest>) : Promise.reject(new Error(String(r.status))),
    )
    .catch(() => buildManifest());
  return manifestRequest;
}

function useManifest() {
  const [manifest, setManifest] = useState<VersionsManifest | null>(null);
  useEffect(() => {
    let active = true;
    void loadManifest().then((m) => active && setManifest(m));
    return () => {
      active = false;
    };
  }, []);
  return manifest;
}

/** 跳到另一个版本的同一页；那个版本没有这一页时跳到它的首页 */
const goToVersion = (v: SiteVersion) => goToSite(v.path);

/** 跳到网站某个版本（path 相对网站根路径，线上最新版为 "/"）的同一页 */
async function goToSite(path: string) {
  const base = `${SITE_ROOT}${path}`.replace(/\/$/, "");
  const page = window.location.pathname.slice(BASE_PATH.length) || "/";
  const target = `${base}${page}`;
  try {
    const res = await fetch(target, { method: "HEAD" });
    window.location.href = res.ok ? target : `${base}/`;
  } catch {
    window.location.href = `${base}/`;
  }
}

function readSeen() {
  try {
    return window.localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
}
function writeSeen(minor: string) {
  try {
    window.localStorage.setItem(SEEN_KEY, minor);
  } catch {
    // 浏览器禁用存储时，提示只是每次都会出现，不影响使用
  }
}

/** ≥768px（md）时为 true；服务端渲染时为 null */
function useIsDesktop() {
  const [desktop, setDesktop] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return desktop;
}

/** 是否该显示更新提示。只在最新版网站上提示；第一次访问只记录版本。 */
function useUpdateNotice(enabled: boolean) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!enabled || IS_SNAPSHOT || IS_STAGING) return;
    const seen = readSeen();
    if (!seen) writeSeen(CURRENT_MINOR);
    else if (compareMinor(CURRENT_MINOR, seen) > 0) setShow(true);
  }, [enabled]);
  const dismiss = () => {
    setShow(false);
    writeSeen(CURRENT_MINOR);
  };
  return [show, dismiss] as const;
}

/**
 * 顶部的版本按钮：点击展开版本菜单。
 * @param notice 在哪种屏幕宽度下负责显示更新提示（侧栏和移动端顶栏各有一个版本按钮，只让看得见的那个弹提示）
 */
export function VersionSwitcher({ notice }: { notice?: "desktop" | "mobile" }) {
  const router = useRouter();
  const manifest = useManifest();
  const isDesktop = useIsDesktop();
  const visible = notice != null && isDesktop != null && (notice === "desktop") === isDesktop;
  const [showNotice, dismissNotice] = useUpdateNotice(visible);
  const anchorRef = useRef<HTMLSpanElement>(null);

  const versions =
    manifest?.versions ?? buildManifest().versions.filter((v) => v.minor === CURRENT_MINOR);
  const latestMinor = manifest?.latest ?? CURRENT_MINOR;
  const current = versions.find((v) => v.minor === CURRENT_MINOR);

  return (
    <>
      <span ref={anchorRef} className="inline-flex">
        <BadgeAnchor>
          <Dropdown>
            <Button
              variant="ghost"
              size="xs"
              endIcon={<DownSmallLineIcon />}
              aria-label={`DS ${CURRENT_LABEL}，切换版本`}
            >
              DS {CURRENT_LABEL}
            </Button>
            <DropdownMenu
              aria-label="切换版本"
              selectionMode="single"
              disallowEmptySelection
              selectedKeys={[CURRENT_MINOR]}
              onSelectionChange={(keys) => {
                const minor = keys === "all" ? undefined : [...keys][0];
                const v = versions.find((x) => x.minor === minor);
                if (v && v.minor !== CURRENT_MINOR) void goToVersion(v);
              }}
            >
              {versions.map((v) => (
                <DropdownItem
                  key={v.minor}
                  id={v.minor}
                  title={`DS ${v.label}`}
                  textValue={`DS ${v.label}`}
                  tag={
                    v.minor === latestMinor ? (
                      <Tag size="xs" variant="soft" color="accent">
                        最新
                      </Tag>
                    ) : undefined
                  }
                  description={`${v.date} 发布 · 组件包 v${v.version}`}
                />
              ))}
            </DropdownMenu>
          </Dropdown>
          {showNotice ? <Badge variant="dot" size="sm" aria-label="有新版本" /> : null}
        </BadgeAnchor>
      </span>
      {showNotice ? (
        // 气泡指向版本按钮（triggerRef），但不由它触发：点版本按钮仍然打开版本菜单
        <Popover
          isOpen
          onOpenChange={(open) => {
            if (!open) dismissNotice();
          }}
        >
          <PopoverContent
            triggerRef={anchorRef}
            isNonModal
            placement="bottom start"
            title={`DS ${CURRENT_LABEL} 已发布`}
            prevLabel="查看更新日志"
            onPrev={() => {
              dismissNotice();
              router.push("/docs/changelog");
            }}
            nextLabel="知道了"
            onNext={dismissNotice}
            closeLabel="关闭"
          >
            <ul className="flex list-disc flex-col gap-1 pl-5">
              {(current?.highlights ?? CURRENT_RELEASE.highlights).map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>
      ) : null}
    </>
  );
}

/** 测试环境顶部的提示条：这里是还没发布的改动，提供去线上版同一页的入口。 */
export function StagingBanner() {
  if (!IS_STAGING) return null;
  return (
    <AnnouncementBanner
      tone="accent"
      actionLabel="前往线上版"
      onAction={() => void goToSite("/")}
    >
      测试环境：还没发布的改动{DOCS_COMMIT ? `（${DOCS_COMMIT}）` : ""}，组件包仍是 {CURRENT_LABEL}
    </AnnouncementBanner>
  );
}

/** 旧版本快照顶部的提示条：告诉读者这是旧版本，并提供去最新版同一页的入口。 */
export function OldVersionBanner() {
  const manifest = useManifest();
  if (!IS_SNAPSHOT || !manifest || compareMinor(manifest.latest, CURRENT_MINOR) <= 0) return null;
  const latest = manifest.versions[0];
  if (!latest) return null;
  return (
    <AnnouncementBanner
      tone="dark"
      actionLabel={`前往最新版 ${latest.label}`}
      onAction={() => void goToVersion(latest)}
    >
      你正在查看 DS {CURRENT_LABEL}（旧版本）
    </AnnouncementBanner>
  );
}
