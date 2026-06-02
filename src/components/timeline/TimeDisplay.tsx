import { useTimelineStore } from "@/stores/useTimelineStore";
import { simTimeToUTC, formatDuration } from "@/utils/time";
import {
  SIMULATION_START_EPOCH,
  SIMULATION_DURATION,
} from "@/data/trajectories";

export default function TimeDisplay() {
  const currentTime = useTimelineStore((s) => s.currentTime);
  const duration = useTimelineStore((s) => s.duration);

  const utcFull = simTimeToUTC(SIMULATION_START_EPOCH, currentTime);
  const datePart = utcFull.slice(0, 10);
  const timePart = utcFull.slice(11, 19);
  const elapsed = formatDuration(currentTime);
  const total = formatDuration(duration ?? SIMULATION_DURATION);

  return (
    <div className="flex flex-col gap-0.5 min-w-[160px]">
      <span className="label-tactical text-[9px]">Simulation Time</span>

      <div className="flex items-baseline gap-1.5">
        <span
          className="text-data font-semibold leading-none tabular-nums"
          style={{
            color: "rgb(14, 124, 181)",
            fontSize: "15px",
            letterSpacing: "-0.02em",
          }}
        >
          {timePart}
        </span>
        <span
          className="text-data leading-none text-[9px]"
          style={{ color: "var(--color-text-muted)" }}
        >
          UTC
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span
          className="text-data text-[9px] tabular-nums"
          style={{ color: "rgba(74, 114, 142, 0.8)" }}
        >
          {datePart}
        </span>
        <span style={{ color: "rgba(45, 78, 110, 0.9)", fontSize: "8px" }}>
          ·
        </span>
        <span
          className="text-data text-[9px] tabular-nums"
          style={{ color: "rgba(74, 114, 142, 0.65)" }}
        >
          {elapsed} / {total}
        </span>
      </div>
    </div>
  );
}
