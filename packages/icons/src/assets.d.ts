/** 静态资源导入（Next.js 会把 SVG 文件处理为 { src, width, height }）。 */
declare module "*.svg" {
  const content: string | { src: string; width: number; height: number };
  export default content;
}
declare module "*.jpg" {
  const content: string | { src: string; width: number; height: number };
  export default content;
}
declare module "*.png" {
  const content: string | { src: string; width: number; height: number };
  export default content;
}
