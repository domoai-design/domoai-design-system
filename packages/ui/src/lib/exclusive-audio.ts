/** 正在播放的那一段 */
let current: HTMLAudioElement | null = null;

/** 同一时间只播一段音频：在 `<audio onPlay>` 里调用，暂停上一段。 */
export function claimPlayback(audio: HTMLAudioElement) {
  if (current && current !== audio) current.pause();
  current = audio;
}
