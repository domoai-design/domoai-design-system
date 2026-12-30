/** 正在播放的那一段 */
let current: HTMLMediaElement | null = null;

/** 同一时间只播一段有声的音频 / 视频：在 `onPlay` 里调用，暂停上一段。 */
export function claimPlayback(media: HTMLMediaElement) {
  if (current && current !== media) current.pause();
  current = media;
}
