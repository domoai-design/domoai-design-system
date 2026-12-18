import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const waveformPlayerMeta: ComponentMeta = {
  name: "WaveformPlayer",
  description:
    "波形音频播放条：播放 / 暂停按钮 + 波形进度（点按或拖动定位，已播放亮色、未播放暗色）+ 当前 / 总时长。用于手机端音频全屏预览（UploadPreview、Agent 素材预览）。基于原生 audio。",
  figma: { page: "AudioPlayer", nodeId: "16069:93653", url: figmaUrl("16069:93653") },
  usage: {
    do: [
      "全屏预览单个音频素材时使用；传 `src` 即可，播放状态默认由组件自己管理。",
      "有真实波形数据时传 `peaks`（任意长度的振幅数组，自动归一化并压缩成 `barCount` 根）；没有时显示固定的占位波形。",
      "需要和外部同步（例如同一时间只播一个）时用受控的 `isPlaying` + `onPlayingChange`。",
      "宽度跟随父容器，波形填满中间剩余宽度。",
    ],
    dont: [
      "不要在需要音量、全屏的场景用它；那类场景用 AudioPlayer。",
      "不要用它播放视频；视频用视频播放条。",
      "不要用 className 改背景色、高度。",
    ],
  },
  props: [
    { name: "src", type: "string", description: "音频地址；不传时只做展示（配合 duration / currentTime）" },
    {
      name: "peaks",
      type: "number[]",
      description: "真实波形振幅（任意长度、按最大值归一化）；不传时用占位波形",
    },
    { name: "barCount", type: "number", default: "40", description: "波形条数，在可用宽度内均匀分布" },
    {
      name: "isPlaying / defaultPlaying",
      type: "boolean",
      default: "false",
      description: "是否播放（受控 / 非受控）",
      figmaProp: "state=playing",
    },
    {
      name: "onPlayingChange",
      type: "(isPlaying: boolean) => void",
      description: "播放 / 暂停切换（含播放结束）",
    },
    {
      name: "currentTime / defaultCurrentTime",
      type: "number（秒）",
      default: "0",
      description: "播放位置",
      figmaProp: "currentTime",
    },
    {
      name: "onTimeChange",
      type: "(seconds: number) => void",
      description: "播放推进，或在波形上点按 / 拖动（按整秒定位）/ 方向键定位",
    },
    {
      name: "duration",
      type: "number（秒）",
      description: "总时长；不传时读取音频元数据",
      figmaProp: "totalTime",
    },
    { name: "aria-label", type: "string", default: '"Audio player"', description: "无障碍名称" },
  ],
  examples: [
    { title: "基础", code: '<WaveformPlayer src="/voice.mp3" />' },
    { title: "真实波形", code: '<WaveformPlayer src="/voice.mp3" peaks={peaks} />' },
    {
      title: "受控播放",
      code: "<WaveformPlayer src={url} isPlaying={playing} onPlayingChange={setPlaying} />",
    },
  ],
};
