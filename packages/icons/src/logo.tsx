import type { ImgHTMLAttributes } from "react";
import avatarAsset from "../assets/brand/domoai-logo-avatar.jpg";
import avatarRoundAsset from "../assets/brand/domoai-logo-avatar-round.png";
import wordmarkBlackAsset from "../assets/brand/domoai-wordmark-black.svg";
import wordmarkWhiteAsset from "../assets/brand/domoai-wordmark-white.svg";

/**
 * DomoAI 品牌 Logo（Figma：Brand 页 / Logo #434:2425，variant = white / black / icon；用法见 Brand Style Guide 8195:93681）。
 * - variant="white"：机器人头像 + DomoAI 白字，用于深色背景，原始尺寸 105×30（"full" 是它的旧名，仍可用）
 * - variant="black"：机器人头像 + DomoAI 黑字，用于浅色背景（白底）和彩色背景（如品牌绿），尺寸同上
 * - variant="icon"：仅圆形头像，原始尺寸 28×28
 *
 * 头像是位图，不能嵌进 SVG：Chromium 缩放 SVG 里的位图质量很差，小尺寸下明显发糊。所以
 * - white / black：<img> 的 src 是只有矢量字样的 SVG（105×30 画布，左侧留出头像位置），
 *   头像用圆形 PNG（由 320×320 原图裁成，四角透明）作为同一个 <img> 的背景，按百分比定位，跟着尺寸缩放；
 * - icon：直接用 320×320 JPEG 原图 + 圆形裁切。
 * 位图以静态文件引用，不内联到 JS 中。
 */
export interface DomoAILogoProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height"> {
  /** white 深色背景（默认）/ black 浅色或彩色背景 / icon 仅头像；"full" 同 "white"（旧名）。 */
  variant?: "white" | "black" | "icon" | "full";
  /** 高度（px），宽度按比例计算。默认 white / black 30、icon 28。 */
  height?: number;
}

const srcOf = (a: string | { src: string }) => (typeof a === "string" ? a : a.src);

/*
 * 头像在 105×30 画布里的位置（Figma Logo white / black：圆直径 27.1515，左上角 1.4242, 1.4242）。
 * background-size 的百分比相对整个元素；background-position 的百分比相对「元素 − 图片」的剩余空间：
 * x = 1.4242 / (105 − 27.1515)，y = 1.4242 / (30 − 27.1515) = 50%（垂直居中）。
 */
const AVATAR_BACKGROUND = {
  backgroundRepeat: "no-repeat",
  backgroundSize: "25.8586% 90.505%",
  backgroundPosition: "1.8295% 50%",
} as const;

export function DomoAILogo({ variant = "white", height, alt = "DomoAI", ...rest }: DomoAILogoProps) {
  const isFull = variant !== "icon";
  const h = height ?? (isFull ? 30 : 28);
  const w = Math.round(isFull ? (h * 105) / 30 : h);
  if (isFull) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        {...rest}
        src={srcOf(variant === "black" ? wordmarkBlackAsset : wordmarkWhiteAsset)}
        width={w}
        height={h}
        alt={alt}
        style={{ ...AVATAR_BACKGROUND, backgroundImage: `url(${srcOf(avatarRoundAsset)})`, ...rest.style }}
      />
    );
  }
  // 圆形直径为画布的 27.15 / 28（与 Figma Logo 的 icon 变体一致）
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...rest} src={srcOf(avatarAsset)} width={w} height={h} alt={alt} style={{ clipPath: "circle(48.5%)", objectFit: "cover", ...rest.style }} />;
}
