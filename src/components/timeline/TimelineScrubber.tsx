import { useCallback, useRef } from "react";
import { useTimelineStore } from "@/stores/useTimelineStore";
import { SIMULATION_DURATION } from "@/data/trajectories";
import { formatDuration } from "@/utils/time";

export default function TimelineScrubber() {
  const currentTime = useTimelineStore((s) => s.currentTime);
  const setCurrentTime = useTimelineStore((s) => s.setCurrentTime);
  const setIsPlaying = useTimelineStore((s) => s.setIsPlaying);
  const wasPlayingRef = useRef(false);

  const handleScrubStart = useCallback(() => {
    const { isPlaying } = useTimelineStore.getState();
    wasPlayingRef.current = isPlaying;
    setIsPlaying(false);
  }, [setIsPlaying]);

  const handleScrubChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const t = Number(e.target.value);
      const refContainer = (window as unknown as Record<string, unknown>)
        .__maritimeCurrentTimeRef;
      if (
        refContainer &&
        typeof refContainer === "object" &&
        "current" in refContainer
      ) {
        (refContainer as { current: number }).current = t;
      }
      setCurrentTime(t);
    },
    [setCurrentTime],
  );

  const handleScrubEnd = useCallback(() => {
    if (wasPlayingRef.current) setIsPlaying(true);
  }, [setIsPlaying]);

  const progress = currentTime / SIMULATION_DURATION;

  // Five evenly-spaced tick marks using real simulation timestamps
  const TICKS = [0, 0.25, 0.5, 0.75, 1.0] as const;

  return (
    <div className="flex-1 flex flex-col px-2 gap-2 mt-2">
      <div className="relative flex">
        <div
          className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[4px] rounded-full"
          style={{ background: "rgba(28, 58, 88, 0.65)" }}
        />

        <div
          className="absolute left-0 top-[55%] z-20 -translate-y-1/2 h-[4px] rounded-full pointer-events-none"
          style={{
            width: `${progress * 100}%`,
            background:
              "linear-gradient(90deg, rgba(10,95,140,0.55) 0%, rgba(14,124,181,0.80) 100%)",
            boxShadow: "0 0 6px rgba(14,124,181,0.35)",
          }}
        />

        <input
          type="range"
          className="scrubber relative z-10"
          min={0}
          max={SIMULATION_DURATION}
          step={1}
          value={currentTime}
          onMouseDown={handleScrubStart}
          onTouchStart={handleScrubStart}
          onChange={handleScrubChange}
          onMouseUp={handleScrubEnd}
          onTouchEnd={handleScrubEnd}
          aria-label="Timeline position"
          aria-valuemin={0}
          aria-valuemax={SIMULATION_DURATION}
          aria-valuenow={Math.round(currentTime)}
        />
      </div>

      {/* Time tick marks — real timestamps, not percentages */}
      <div className="flex justify-between px-0.5" aria-hidden>
        {TICKS.map((pct) => (
          <span
            key={pct}
            className="text-[9px] font-mono tabular-nums"
            style={{
              color:
                pct === 0 || pct === 1
                  ? "var(--color-text-secondary)"
                  : "var(--color-text-muted)",
            }}
          >
            {formatDuration(pct * SIMULATION_DURATION)}
          </span>
        ))}
      </div>
    </div>
  );
}
