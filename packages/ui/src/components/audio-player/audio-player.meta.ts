import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const audioPlayerMeta: ComponentMeta = {
  name: "AudioPlayer",
  description:
    "胶囊形音频播放条：播放 / 暂停、时间、可拖动进度条（悬停预览），可选音量与全屏按钮。基于原生 audio + React Aria Slider。",
  figma: { page: "AudioPlayer", nodeId: "726:8112", url: figmaUrl("726:8112") },
  usage: {
    do: [
      "试听生成的语音、配乐时使用；传 `src` 即可，播放状态默认由组件自己管理。",
      "需要和外部同步（例如同一时间只播一个）时用受控的 `isPlaying` + `onPlayingChange`。",
      "音频有音量差异、需要用户调节时加 `showVolume`（悬停音量按钮展开音量条，点击切换静音）。",
      "悬停、拖动进度条、展开音量条这些交互状态由组件内部处理，不需要也不能通过 props 指定。",
    ],
    dont: [
      "不要用它播放视频；视频用 <video> 自带控件或视频播放组件。",
      "不要用 className 改背景色、高度。",
    ],
  },
  props: [
    {
      name: "src",
      type: "string",
      description: "音频地址；不传时只做展示（配合 duration / currentTime）",
    },
    {
      name: "isPlaying / defaultPlaying",
      type: "boolean",
      default: "false",
      description: "是否播放（受控 / 非受控）",
      figmaProp: "播放中",
    },
    {
      name: "onPlayingChange",
      type: "(isPlaying: boolean) => void",
      description: "播放 / 暂停切换（含播放结束）",
    },
    {
      name: "isMuted / defaultMuted",
      type: "boolean",
      default: "false",
      description: "是否静音",
      figmaProp: "静音",
    },
    { name: "volume / defaultVolume", type: "number (0–1)", default: "1", description: "音量" },
    {
      name: "currentTime / defaultCurrentTime",
      type: "number（秒）",
      default: "0",
      description: "播放位置",
    },
    {
      name: "onTimeChange",
      type: "(seconds: number) => void",
      description: "播放推进或拖动进度条",
    },
    { name: "duration", type: "number（秒）", description: "总时长；不传时读取音频元数据" },
    {
      name: "showVolume",
      type: "boolean",
      default: "false",
      description: "显示音量按钮与音量条",
      figmaProp: "带音频",
    },
    {
      name: "isFullscreen / onFullscreenChange",
      type: "boolean / (v: boolean) => void",
      description: "全屏按钮状态与回调；传了回调才显示按钮",
    },
    { name: "aria-label", type: "string", default: '"Audio player"', description: "无障碍名称" },
  ],
  examples: [
    { title: "基础", code: '<AudioPlayer src="/voice.mp3" />' },
    { title: "带音量", code: '<AudioPlayer src="/voice.mp3" showVolume />' },
    {
      title: "受控播放",
      code: "<AudioPlayer src={url} isPlaying={playing} onPlayingChange={setPlaying} />",
    },
  ],
};
