const audioCache = new Map<string, HTMLAudioElement>();

function playEffect(src: string, volume: number): void {
  if (typeof Audio === 'undefined') return;
  let audio = audioCache.get(src);
  if (!audio) {
    audio = new Audio(src);
    audio.preload = 'auto';
    audio.volume = volume;
    audioCache.set(src, audio);
  }
  audio.currentTime = 0;
  void audio.play().catch(() => {});
}

/**
 * Play the laugh sound effect when a player answers wrong or opens a red card.
 */
export function playFailLaugh(): void {
  playEffect('/audio/fail-laugh.mp3', 0.85);
}

/**
 * Play the celebration sound effect on a correct goal or when the final top 3 appears.
 */
export function playSiuuu(): void {
  playEffect('/audio/siuuu.mp3', 0.85);
}
