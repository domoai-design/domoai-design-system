import { BytedanceIcon, DomoAILogo } from "@domoai/icons/brand";
import { ModelBadge, type ModelInfoProps } from "@domoai/ui";
import type { ReactNode } from "react";
import { withBase } from "../lib/base-path";

/*
 * 模型菜单示例数据：Figma CreationPanel 页「1.0.0 模型选择器改版」1.2.1–1.2.8（12/19 的顺序）。
 * 线上的模型、顺序、价格以产品文档为准，这里只是示例。
 */

type LogoKey = "domoai" | "bytedance" | "openai" | "google" | "kling" | "meta" | "minimax" | "magi";

const img = (name: string) => {
  const src = withBase(`/visual/creation-panel/${name}.svg`);
  return { node: <img src={src} alt="" width={24} height={24} />, code: `<img src="/logos/${name}.svg" alt="" width={24} height={24} />` };
};

/** Logo：DomoAI 28px，其他品牌 24px（Figma ModelLogo）。 */
export const MODEL_LOGOS: Record<LogoKey, { node: ReactNode; code: string }> = {
  domoai: { node: <DomoAILogo variant="icon" height={28} alt="" />, code: '<DomoAILogo variant="icon" height={28} alt="" />' },
  bytedance: { node: <BytedanceIcon size={24} />, code: "<BytedanceIcon size={24} />" },
  openai: img("openai-24"),
  google: img("google"),
  kling: img("kling"),
  meta: img("meta"),
  minimax: img("minimax"),
  magi: img("magi"),
};

export interface ModelData {
  name: string;
  logo: LogoKey;
  badge?: "popular" | "new";
  /** 起价文字（From 2.5）；视频按秒带 /s，图片按张 */
  price: string;
  perSecond?: boolean;
  /** 参数标签；Relax Mode 高亮 */
  tags: string[];
}

const RELAX = "Relax Mode";

export type ModelMenuKey = "omni" | "i2v" | "frames" | "character" | "t2v" | "avatar" | "videoUpscale" | "imageEdit" | "imageUpscale";

const v = (name: string, logo: LogoKey, price: string, tags: string[], badge?: ModelData["badge"]): ModelData => ({ name, logo, price, perSecond: true, tags, badge });
const i = (name: string, logo: LogoKey, price: string, tags: string[], badge?: ModelData["badge"]): ModelData => ({ name, logo, price, tags, badge });

export const MODEL_MENUS: Record<ModelMenuKey, ModelData[]> = {
  omni: [
    v("DomoAI 2.6", "domoai", "From X", ["Up to 15s", "768p", RELAX], "popular"),
    v("Seedance 2.5 Flash", "bytedance", "From 5", ["Up to 30s", "720p", "20 refs"], "popular"),
    v("Seedance 2.6", "bytedance", "From 35", ["Up to 30s", "4K", "50 refs"], "new"),
    v("MAGI-2", "magi", "From 11", ["Up to 30s", "1080p", "20 refs"], "new"),
    v("Muse Video 2", "meta", "From 10.8", ["Up to 30s", "720p", "30 refs"], "new"),
    v("MiniMax H3", "minimax", "From 5", ["Up to 15s", "2K", "12 refs"]),
    v("Seedance 2.5", "bytedance", "From 7.5", ["Up to 30s", "4K", "50 refs"]),
  ],
  i2v: [
    v("DomoAI 2.6", "domoai", "From 2.5", ["Up to 15s", "768p", RELAX], "popular"),
    v("Seedance 2.5 Flash", "bytedance", "From 5", ["Up to 30s", "720p"], "popular"),
    v("Muse Video 2", "meta", "From 10.8", ["Up to 30s", "720p"], "new"),
    v("Kling 4.5 Preview", "kling", "From 7", ["Up to 45s", "1080p"], "new"),
    v("DomoAI 2.5", "domoai", "From 2", ["Up to 15s", "720p", RELAX]),
    v("Seedance 2.0 Fast", "bytedance", "From 3.8", ["Up to 15s", "720p"]),
    v("Seedance 2.0", "bytedance", "From 12", ["Up to 15s", "1080p"]),
    v("DomoAI 2.4.1 Fast", "domoai", "From 1.4", ["Up to 10s", "720p", RELAX]),
    v("DomoAI 2.4.1 Advanced", "domoai", "From 4", ["Up to 10s", "720p", RELAX]),
    v("DomoAI 2.4 Advanced", "domoai", "From 4", ["Up to 10s", "720p", RELAX]),
    v("DomoAI 2.4 Fast", "domoai", "From 1.4", ["Up to 10s", "720p", RELAX]),
  ],
  frames: [
    v("Seedance 2.5 Flash", "bytedance", "From 5", ["Up to 30s", "720p"], "popular"),
    v("DomoAI 2.6", "domoai", "From 2.5", ["Up to 15s", "768p", RELAX], "new"),
    v("MiniMax H3", "minimax", "From 5", ["Up to 15s", "2K"]),
    v("Seedance 2.5", "bytedance", "From 7.5", ["Up to 30s", "4K"]),
    v("Seedance 2.0 Fast", "bytedance", "From 3.8", ["Up to 15s", "720p"]),
    v("Seedance 2.0", "bytedance", "From 12", ["Up to 15s", "1080p"]),
    v("DomoAI 2.4.1", "domoai", "From 4", ["Up to 8s", "720p", RELAX]),
  ],
  character: [
    v("Kling 4.0", "kling", "From 30", ["Up to 30s", "1080p"], "popular"),
    v("Seedance 2.0 Fast", "bytedance", "From 3.8", ["Up to 15s", "720p"]),
    v("Seedance 2.0", "bytedance", "From 12.3", ["Up to 15s", "1080p"]),
    v("DomoAI 2.4.1", "domoai", "From 3", ["Up to 30s", "720p", RELAX]),
  ],
  t2v: [
    v("Seedance 2.0 Fast", "bytedance", "From 3.8", ["Up to 15s", "720p"], "popular"),
    v("Seedance 2.0", "bytedance", "From 12", ["Up to 15s", "1080p"]),
    v("DomoAI 2.4 Advanced", "domoai", "From 4", ["Up to 10s", "720p", RELAX]),
    v("DomoAI 2.4 Fast", "domoai", "From 1.4", ["Up to 10s", "720p", RELAX]),
  ],
  avatar: [v("DomoAI Avatar V3", "domoai", "From 3", ["Up to 60s", "720p"], "new"), v("DomoAI Avatar V2", "domoai", "From 3", ["Up to 60s"])],
  videoUpscale: [v("DomoAI Upscaler V2", "domoai", "From 2", ["Up to 60s", "4K"], "popular"), v("DomoAI Upscaler V1", "domoai", "From 3", ["Up to 60s", "4K"])],
  imageEdit: [
    i("DomoAI Image 2.5", "domoai", "From 3", ["4K", "9 refs", RELAX], "popular"),
    i("GPT Image 2.6 Sunburst", "openai", "From 12", ["4K", "16 refs", RELAX], "popular"),
    i("Seedream 5.5", "bytedance", "From 5", ["4K", "10 refs"], "new"),
    i("Nano Banana 3", "google", "From 7", ["8K", "14 refs", RELAX]),
    i("GPT Image 2.6 Flare", "openai", "From 12", ["4K", "16 refs", RELAX]),
    i("Nano Banana 2.1", "google", "From 7", ["4K", "14 refs", RELAX]),
    i("GPT Image 2.5 Sunburst", "openai", "From 10", ["4K", "16 refs", RELAX]),
    i("GPT Image 2.5 Flare", "openai", "From 10", ["4K", "16 refs", RELAX]),
    i("GPT Image 2", "openai", "From 10", ["4K", "9 refs", RELAX]),
    i("Nano Banana Pro", "google", "From 15", ["4K", "9 refs", RELAX]),
  ],
  imageUpscale: [i("DomoAI Upscaler V2", "domoai", "From 4", ["6K"], "popular"), i("DomoAI Upscaler V1", "domoai", "From 2", ["4K"])],
};

/** 提示词字数上限跟所选模型走；没列出的用各功能的默认上限。线上以产品文档为准。 */
export const PROMPT_LIMITS: Record<string, number> = {
  "Seedance 2.5 Flash": 15000,
  "DomoAI 2.6": 7000,
  "Seedance 2.0 Fast": 4000,
  "Kling 4.0": 8000,
  "GPT Image 2.6 Sunburst": 32000,
  "GPT Image 2.6 Flare": 32000,
};

/** 转成 CreationModelRow / ModelMenuItem 的 props。 */
export function modelProps(m: ModelData): ModelInfoProps {
  return {
    logo: MODEL_LOGOS[m.logo].node,
    name: m.name,
    badges: m.badge ? <ModelBadge kind={m.badge} /> : undefined,
    price: { label: m.price, perSecond: m.perSecond },
    tags: m.tags.map((label) => (label === RELAX ? { label, highlight: true } : { label })),
  };
}

/** 示例代码里的一条模型数据。 */
export function modelDataCode(m: ModelData): string {
  const tags = m.tags.map((t) => (t === RELAX ? `{ label: "${t}", highlight: true }` : `{ label: "${t}" }`)).join(", ");
  return `{ id: "${m.name}", logo: ${MODEL_LOGOS[m.logo].code}, name: "${m.name}"${m.badge ? `, badges: <ModelBadge kind="${m.badge}" />` : ""}, price: { label: "${m.price}"${m.perSecond ? ", perSecond: true" : ""} }, tags: [${tags}] }`;
}
