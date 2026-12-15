import type { ImgHTMLAttributes } from "react";
import avatarAsset from "../assets/brand/domoai-logo-avatar.jpg";
import blackAsset from "../assets/brand/domoai-logo-black.svg";
import whiteAsset from "../assets/brand/domoai-logo-white.svg";

/**
 * DomoAI 品牌 Logo（Figma：Brand 页 / Logo #434:2425，variant = white / black / icon；用法见 Brand Style Guide 8195:93681）。
 * - variant="white"：机器人头像 + DomoAI 白字，用于深色背景，原始尺寸 105×30（"full" 是它的旧名，仍可用）
 * - variant="black"：机器人头像 + DomoAI 黑字，用于浅色背景（白底）和彩色背景（如品牌绿），尺寸同上
 * - variant="icon"：仅圆形头像，原始尺寸 28×28
 * 含位图（头像），以 <img> 引用静态文件，不内联到 JS 中。
 * icon 直接用头像原图（320×320 JPEG）+ 圆形裁切：SVG 里嵌位图时，Chromium 缩放质量差，36px 下明显发糊。
 */
export interface DomoAILogoProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height"> {
  /** white 深色背景（默认）/ black 浅色或彩色背景 / icon 仅头像；"full" 同 "white"（旧名）。 */
  variant?: "white" | "black" | "icon" | "full";
  /** 高度（px），宽度按比例计算。默认 white / black 30、icon 28。 */
  height?: number;
}

const srcOf = (a: string | { src: string }) => (typeof a === "string" ? a : a.src);

export function DomoAILogo({ variant = "white", height, alt = "DomoAI", ...rest }: DomoAILogoProps) {
  const isFull = variant !== "icon";
  const h = height ?? (isFull ? 30 : 28);
  const w = Math.round(isFull ? (h * 105) / 30 : h);
  if (isFull) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...rest} src={srcOf(variant === "black" ? blackAsset : whiteAsset)} width={w} height={h} alt={alt} />;
  }
  // 圆形直径为画布的 27.15 / 28（与 Figma Logo 的 icon 变体一致）
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...rest} src={srcOf(avatarAsset)} width={w} height={h} alt={alt} style={{ clipPath: "circle(48.5%)", objectFit: "cover", ...rest.style }} />;
}
