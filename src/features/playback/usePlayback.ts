import { useEffect, useState } from "react";

export function usePlayback(
  length: number,
  initialIndex = 0,
  intervalMs = 2200,
  initialSpeed = 1,
) {
  const [position, setIndex] = useState(initialIndex);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(initialSpeed);
  const end = length - 1;
  const index = length ? Math.min(position, end) : position;
  const running = playing && index < end;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 === end) setPlaying(false);
    }, intervalMs / speed);
    return () => clearTimeout(timer);
  }, [end, index, running, speed, intervalMs]);
  function seek(position: number) {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(end, position)));
  }
  function play() {
    if (index >= end) setIndex(0);
    setPlaying(true);
  }
  return {
    length,
    index,
    speed,
    setSpeed,
    seek,
    restore: (position: number, speed: number, autoplay = false) => {
      setPlaying(autoplay);
      setIndex(position);
      setSpeed(speed);
    },
    play,
    running,
    pause: () => setPlaying(false),
  };
}
