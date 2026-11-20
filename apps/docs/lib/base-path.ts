/**
 * 网站部署在子路径下时（GitHub Pages 项目页：/domoai-design-system-site），public/ 里的静态文件路径要加上前缀。
 * Next 的 <Link>、静态 import 的图片会自动处理；手写的 "/visual/..."、"/compare/..." 要经过 withBase。
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const withBase = (path: string) => (path.startsWith("/") ? `${BASE_PATH}${path}` : path);
