/**
 * 网站部署在子路径下时（例如 GitHub Pages 项目页 /仓库名/），public/ 里的静态文件路径要加上前缀；
 * 现在的线上站点 https://domoai-design.github.io/ 在根路径，BASE_PATH 为空。
 * Next 的 <Link>、静态 import 的图片会自动处理；手写的 "/visual/..."、"/compare/..." 要经过 withBase。
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const withBase = (path: string) => (path.startsWith("/") ? `${BASE_PATH}${path}` : path);

/**
 * 版本快照：每个版本另存一份网站在 /v/<x.y>/（构建时 NEXT_PUBLIC_BASE_PATH=/v/<x.y>）。
 * IS_SNAPSHOT：当前构建是不是快照；SITE_ROOT：网站根路径（快照的 BASE_PATH 去掉 /v/<x.y>）。
 * 跨版本的链接（/versions.json、其他版本的页面）要用 SITE_ROOT 拼，不能用 withBase。
 */
export const IS_SNAPSHOT = /\/v\/[^/]+$/.test(BASE_PATH);

/**
 * 测试环境：dev 分支自动构建到 /staging/（NEXT_PUBLIC_DOCS_ENV=staging、NEXT_PUBLIC_BASE_PATH=/staging），
 * 放的是还没发布的改动；不弹更新提示，版本菜单和「前往线上版」都指向根路径的线上网站。
 */
export const IS_STAGING = process.env.NEXT_PUBLIC_DOCS_ENV === "staging";
/** 构建时的提交号（测试环境顶部提示条里显示） */
export const DOCS_COMMIT = (process.env.NEXT_PUBLIC_DOCS_COMMIT ?? "").slice(0, 7);

export const SITE_ROOT = BASE_PATH.replace(/\/(?:v\/[^/]+|staging)$/, "");
