import { useState } from "react";
import { useTimelineStore } from "@/stores/useTimelineStore";
import { cn } from "@/utils/cn";

const STEP = 0.5;
const MIN = 0.1;
const MAX = 100;

export default function PlaybackControls() {
  const isPlaying = useTimelineStore((s) => s.isPlaying);
  const playbackSpeed = useTimelineStore((s) => s.playbackSpeed);
  const togglePlay = useTimelineStore((s) => s.togglePlay);
  const setPlaybackSpeed = useTimelineStore((s) => s.setPlaybackSpeed);

  const [inputVal, setInputVal] = useState(String(playbackSpeed));
  const [focused, setFocused] = useState(false);

  const commitSpeed = (raw: string) => {
    const v = parseFloat(raw);
    if (!isNaN(v) && v > 0) {
      setPlaybackSpeed(v);
      setInputVal(String(Math.max(MIN, Math.min(MAX, v))));
    } else {
      setInputVal(String(playbackSpeed));
    }
  };

  const nudge = (dir: 1 | -1) => {
    const next = Math.max(MIN, Math.min(MAX, playbackSpeed + dir * STEP));
    const rounded = Math.round(next * 10) / 10;
    setPlaybackSpeed(rounded);
    setInputVal(String(rounded));
  };

  return (
    <div
      className="flex items-center gap-3"
      role="toolbar"
      aria-label="Playback controls"
    >
      <button
        onClick={togglePlay}
        className={cn(
          "flex items-center justify-center w-9 h-9 rounded border transition-all duration-200",
          isPlaying
            ? "border-brand-hover/60 text-cyber-cyan"
            : "border-navy-600 text-slate-400 hover:border-brand-hover/40 hover:text-cyber-cyan/80",
        )}
        style={
          isPlaying
            ? {
                background: "rgba(0, 74, 145, 0.15)",
                boxShadow:
                  "0 0 12px rgba(17,138,203,0.18), inset 0 0 8px rgba(0,74,145,0.08)",
              }
            : {
                background: "rgba(20, 40, 64, 0.4)",
              }
        }
        aria-label={isPlaying ? "Pause" : "Play"}
        aria-pressed={isPlaying}
      >
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>

      <div
        className="flex items-stretch rounded overflow-hidden"
        style={{
          border: "1px solid rgba(255, 255, 255, 0.08)",
          borderRadius: "4px",
          overflow: "hidden",
        }}
      >
        <button
          onClick={() => nudge(-1)}
          disabled={playbackSpeed <= MIN}
          className="flex items-center justify-center px-1.5 transition-colors duration-100"
          style={{
            background: "rgba(255, 255, 255, 0.02)",
            borderRight: "1px solid rgba(255, 255, 255, 0.07)",
            color:
              playbackSpeed <= MIN
                ? "rgba(45,78,110,0.5)"
                : "rgba(74,114,142,0.85)",
          }}
          onMouseEnter={(e) => {
            if (playbackSpeed > MIN)
              e.currentTarget.style.color = "rgba(17,138,203,0.9)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color =
              playbackSpeed <= MIN
                ? "rgba(45,78,110,0.5)"
                : "rgba(74,114,142,0.85)";
          }}
          aria-label="Decrease speed"
        >
          <svg
            width="7"
            height="7"
            viewBox="0 0 8 8"
            fill="currentColor"
            aria-hidden
          >
            <polygon points="0,2 8,2 4,7" />
          </svg>
        </button>

        <input
          type="number"
          min={MIN}
          max={MAX}
          step={STEP}
          value={focused ? inputVal : playbackSpeed}
          onChange={(e) => setInputVal(e.target.value)}
          onFocus={() => {
            setFocused(true);
            setInputVal(String(playbackSpeed));
          }}
          onBlur={(e) => {
            setFocused(false);
            commitSpeed(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          className="speed-input w-12 text-center bg-transparent font-mono text-[10px] py-1 outline-none"
          style={{ color: "rgba(17, 138, 203, 0.9)" }}
          aria-label="Playback speed multiplier"
        />

        <button
          onClick={() => nudge(1)}
          disabled={playbackSpeed >= MAX}
          className="flex items-center justify-center px-1.5 transition-colors duration-100"
          style={{
            background: "rgba(255, 255, 255, 0.02)",
            borderLeft: "1px solid rgba(255, 255, 255, 0.07)",
            color:
              playbackSpeed >= MAX
                ? "rgba(45,78,110,0.5)"
                : "rgba(74,114,142,0.85)",
          }}
          onMouseEnter={(e) => {
            if (playbackSpeed < MAX)
              e.currentTarget.style.color = "rgba(17,138,203,0.9)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color =
              playbackSpeed >= MAX
                ? "rgba(45,78,110,0.5)"
                : "rgba(74,114,142,0.85)";
          }}
          aria-label="Increase speed"
        >
          <svg
            width="7"
            height="7"
            viewBox="0 0 8 8"
            fill="currentColor"
            aria-hidden
          >
            <polygon points="0,6 8,6 4,1" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function PlayIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden
    >
      <polygon points="2,1 11,6 2,11" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden
    >
      <rect x="1.5" y="1" width="3.5" height="10" rx="0.5" />
      <rect x="7" y="1" width="3.5" height="10" rx="0.5" />
    </svg>
  );
}
