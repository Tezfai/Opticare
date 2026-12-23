"use client";

import { Pause, Play } from "lucide-react";
import { useRef, useState } from "react";

const bars = [
  8, 14, 22, 10, 19, 32, 20, 13, 9, 18, 28, 36, 23, 12, 18, 26, 15, 8, 14, 25, 18, 11, 7,
];

export default function VoiceSample() {
  const player = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [failed, setFailed] = useState(false);

  async function toggle() {
    const audio = player.current;
    if (!audio) return;
    if (!audio.paused) return audio.pause();
    setFailed(false);
    try {
      await audio.play();
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="sample">
      <audio
        ref={player}
        preload="none"
        src="/opticare-preview.mp3"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => setElapsed(event.currentTarget.currentTime)}
        onEnded={() => setElapsed(0)}
      >
        <track kind="captions" src="/opticare-preview.vtt" srcLang="en" label="English" />
      </audio>
      <button
        type="button"
        onClick={toggle}
        aria-describedby="sample-transcript"
        aria-label={playing ? "Pause voice sample" : "Play voice sample"}
      >
        <span>
          {playing ? (
            <Pause size={17} fill="currentColor" />
          ) : (
            <Play size={17} fill="currentColor" />
          )}
        </span>
        <span className="flex flex-col gap-1 text-left">
          <span className="flex w-full items-center justify-between text-xs font-semibold">
            {failed ? "Retry audio" : "Voice preview"}
            <span className="font-normal tabular-nums text-muted-foreground">
              0:{String(Math.max(0, 11 - Math.floor(elapsed))).padStart(2, "0")}
            </span>
          </span>
          <svg
            aria-hidden="true"
            width="136"
            height="26"
            viewBox="0 0 138 40"
            preserveAspectRatio="none"
          >
            {bars.map((height, index) => {
              const x = index * 6 + 3;
              return (
                <path
                  key={x}
                  d={`M${x},${20 - height / 2}v${height}`}
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  stroke={elapsed && index / bars.length > elapsed / 11 ? "#d6c8fb" : "#8051ef"}
                />
              );
            })}
          </svg>
        </span>
      </button>
    </div>
  );
}
