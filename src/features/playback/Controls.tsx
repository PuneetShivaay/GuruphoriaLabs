import { ArrowLeft, ArrowRight, RotateCcw, Pause, Play } from "lucide-react";
import type { usePlayback } from "./usePlayback";

import type { Language } from "../../content";
import { learningLabels } from "../learning/labels";
import { playbackSpeeds } from "../learning/options";
export function Controls({
  player,
  language,
}: {
  player: ReturnType<typeof usePlayback>;
  language: Language;
}) {
  const t = learningLabels[language];
  const { length, index, running, seek, speed, setSpeed, play, pause } = player;
  const last = length - 1;
  const available = length > 0;
  const finished = index === last;
  const label = running ? t.pause : finished ? t.replay : t.play;
  return (
    <div className="transport surface">
      <div className="actions">
        <button
          aria-label={t.reset}
          title={t.reset}
          disabled={!available}
          onClick={() => seek(0)}
        >
          <RotateCcw size={18} />
        </button>
        <button
          disabled={!available || index === 0}
          onClick={() => seek(index - 1)}
        >
          <ArrowLeft size={17} />
          {t.previous}
        </button>
        <button
          className="play"
          disabled={!available}
          onClick={running ? pause : play}
        >
          {running ? (
            <Pause size={16} fill="currentColor" />
          ) : (
            <Play size={16} fill="currentColor" />
          )}
          {label}
        </button>
        <button
          disabled={!available || finished}
          onClick={() => seek(index + 1)}
        >
          {t.next}
          <ArrowRight size={17} />
        </button>
      </div>
      <div className="timebar">
        {/* A changed range can clamp the native value before React tracks it. */}
        <input
          key={length}
          type="range"
          aria-label={t.timeline}
          aria-valuetext={`${t.step} ${available ? index + 1 : 0} / ${length}`}
          min={0}
          max={Math.max(0, last)}
          disabled={!available}
          value={available ? index : 0}
          onChange={(e) => seek(Number(e.target.value))}
        />
        <span>
          {t.step} {available ? index + 1 : 0} / {length}
        </span>
        <select
          aria-label={t.speed}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
        >
          {playbackSpeeds.map((value) => (
            <option value={value} key={value}>
              {value}×
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
