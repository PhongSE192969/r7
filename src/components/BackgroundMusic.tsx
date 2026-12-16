import { useEffect, useRef } from 'react';

export function BackgroundMusic() {
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const track = audio.current!;
    track.volume = 0.32;
    const pause = () => track.pause();
    const play = () => {
      if (document.hidden || !track.paused) return;
      // Retry on a user gesture when the browser blocks audible autoplay.
      void track.play().catch(() => {});
    };
    const onVisibility = () => document.hidden ? pause() : play();
    const gestures = ['pointerdown', 'touchend', 'click', 'keydown'];

    for (const event of gestures) document.addEventListener(event, play, true);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', play);
    play();
    return () => {
      for (const event of gestures) document.removeEventListener(event, play, true);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', pause);
      window.removeEventListener('pageshow', play);
      pause();
    };
  }, []);

  return <audio ref={audio} src="/audio/background.mp3" loop preload="auto" />;
}
