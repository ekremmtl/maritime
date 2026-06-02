import { useUIStore } from "@/stores/useUIStore";
import { useDataStore } from "@/stores/useDataStore";
import { useTimelineStore } from "@/stores/useTimelineStore";
import { interpolateVesselState } from "@/utils/geo";
import { formatCoord } from "@/utils/geo";
import { formatETA } from "@/utils/time";
import { SIMULATION_DURATION } from "@/data/trajectories";
import {
  VESSEL_TYPE_LABELS,
  VESSEL_STATUS_LABELS,
  toCssRgba,
} from "@/utils/color";
import Badge from "@/components/ui/Badge";
import VesselCard from "./VesselCard";

const FLAG_EMOJI: Record<string, string> = {
  TR: "🇹🇷",
  NL: "🇳🇱",
  DE: "🇩🇪",
  SG: "🇸🇬",
  JP: "🇯🇵",
  IT: "🇮🇹",
  FR: "🇫🇷",
  GR: "🇬🇷",
  RU: "🇷🇺",
  PA: "🇵🇦",
};

export default function VesselPanel() {
  const isPanelOpen = useUIStore((s) => s.isPanelOpen);
  const selectedVesselId = useUIStore((s) => s.selectedVesselId);
  const closePanel = useUIStore((s) => s.closePanel);
  const isAlertPanelOpen = useUIStore((s) => s.isAlertPanelOpen);
  const vessels = useDataStore((s) => s.vessels);
  const currentTime = useTimelineStore((s) => s.currentTime);

  const vessel = vessels.find((v) => v.id === selectedVesselId);
  const liveState = vessel
    ? interpolateVesselState(vessel.trajectory, currentTime)
    : null;

  // When both panels are open, shift VesselPanel 340 px to the left so they sit side-by-side.
  // translateX(0) = flush with right edge
  // translateX(-340px) = beside the AlertPanel
  // translateX(100%) = off-screen (hidden)
  const transform = isPanelOpen
    ? isAlertPanelOpen
      ? "translateX(-340px)"
      : "translateX(0)"
    : "translateX(100%)";

  return (
    <div
      className={`
        absolute top-12 bottom-[67px] right-0 z-30 w-[340px]
        glass-panel rounded-none rounded-l-xl
        border-l border-navy-600 overflow-hidden
        flex flex-col
        transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
      `}
      style={{
        transform,
        borderLeftColor: vessel
          ? toCssRgba(vessel.color, 0.25)
          : "rgba(30, 58, 92, 0.8)",
        background: "rgba(10, 18, 42, 0.96)",
      }}
      role="complementary"
      aria-label="Vessel details panel"
      aria-hidden={!isPanelOpen}
    >
      {vessel && liveState ? (
        <>
          <div
            className="px-5 pt-5 pb-4 border-b"
            style={{ borderBottomColor: toCssRgba(vessel.color, 0.2) }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl" role="img" aria-label={vessel.flag}>
                  {FLAG_EMOJI[vessel.flag] ?? "🏳️"}
                </span>
                <div>
                  <h2
                    className="font-display font-semibold text-sm leading-tight"
                    style={{ color: "var(--color-text-primary)" }}
                  >
                    {vessel.name}
                  </h2>
                  <p
                    className="text-data text-[10px] mt-0.5"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    MMSI: {vessel.mmsi} · {vessel.callSign}
                  </p>
                </div>
              </div>
              <button
                onClick={closePanel}
                className="text-slate-400 hover:text-slate-200 transition-colors p-1 rounded"
                aria-label="Close vessel panel"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden
                >
                  <line x1="1" y1="1" x2="13" y2="13" />
                  <line x1="13" y1="1" x2="1" y2="13" />
                </svg>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <Badge
                label={VESSEL_TYPE_LABELS[vessel.type]}
                type={vessel.type}
              />
              <Badge
                label={VESSEL_STATUS_LABELS[vessel.status]}
                status={vessel.status}
              />
            </div>
          </div>

          <div
            className="relative w-full flex-shrink-0 overflow-hidden"
            style={{ height: "118px" }}
          >
            <img
              src="https://i0.wp.com/khosann.com/wp-content/uploads/2017/12/y%C3%BCk_gemisi-elektrikli-elektrikli_gemi-%C3%A7in-guangzhou.jpg"
              alt="Vessel"
              className="w-full h-full"
              style={{
                objectFit: "cover",
                objectPosition: "center 60%",
                filter: "saturate(0.70) brightness(0.65) contrast(1.05)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(135deg, ${toCssRgba(vessel.color, 0.18)}, transparent 60%)`,
              }}
              aria-hidden
            />
            <div
              className="absolute bottom-0 left-0 right-0 h-10"
              style={{
                background:
                  "linear-gradient(to bottom, transparent, rgba(10, 18, 42, 0.96))",
              }}
              aria-hidden
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.06) 2px, rgba(0,0,0,0.06) 3px)",
              }}
              aria-hidden
            />
          </div>

          {vessel.hasAlert && vessel.alertMessage && (
            <div className="mx-4 mt-4 px-3 py-2.5 rounded border border-alert-critical/40 bg-alert-critical/8 text-alert-critical text-[11px] leading-tight flex items-start gap-2">
              <span
                className="animate-pulse-fast mt-0.5 flex-shrink-0"
                aria-hidden
              >
                ⚠
              </span>
              <span>{vessel.alertMessage}</span>
            </div>
          )}

          <div className="px-5 pt-4 pb-3">
            <SectionHeader label="Live Position" />
            <div
              className="grid grid-cols-2 gap-2 mt-2.5 p-2 rounded"
              style={{
                background: "rgba(255, 255, 255, 0.04)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <CoordCell
                axis="lat"
                value={formatCoord(liveState.position[1], "lat")}
              />
              <CoordCell
                axis="lng"
                value={formatCoord(liveState.position[0], "lng")}
              />
            </div>
          </div>

          <div className="px-5 flex-1 overflow-y-auto pb-4">
            <div className="divider-dim mb-3" />
            <SectionHeader label="Telemetry" accent />
            <div className="mt-1.5">
              <VesselCard
                label="Speed"
                value={liveState.speed.toFixed(1)}
                unit="kn"
                highlight
              />
              <VesselCard
                label="Heading"
                value={`${liveState.heading.toFixed(0)}°`}
                highlight
              />
            </div>

            <div className="divider-dim my-3" />
            <SectionHeader label="Vessel Specs" />
            <div className="mt-1.5">
              <VesselCard label="Length" value={`${vessel.length}`} unit="m" />
              <VesselCard label="Beam" value={`${vessel.beam}`} unit="m" />
              <VesselCard label="Draft" value={`${vessel.draft}`} unit="m" />
              <VesselCard
                label="Gross Tonnage"
                value={vessel.grossTonnage.toLocaleString()}
                unit="GT"
              />
            </div>

            <div className="divider-dim my-3" />
            <SectionHeader label="Voyage" />
            <div className="mt-1.5">
              <VesselCard label="Origin" value={vessel.origin} />
              <VesselCard
                label="Destination"
                value={vessel.destination}
                highlight
              />
              <VesselCard label="ETA" value={formatETA(vessel.eta)} />
              <VesselCard
                label="Remaining"
                value={formatSimRemaining(SIMULATION_DURATION - currentTime)}
                unit=""
                highlight={SIMULATION_DURATION - currentTime > 0}
              />
            </div>
          </div>

          <div
            className="h-[2px] w-full flex-shrink-0"
            style={{
              background: `linear-gradient(90deg, transparent, ${toCssRgba(vessel.color, 0.7)}, transparent)`,
            }}
          />
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center text-slate-600 text-sm">
          No vessel selected
        </div>
      )}
    </div>
  );
}

function SectionHeader({
  label,
  accent = false,
}: {
  label: string;
  accent?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      {accent && (
        <span
          className="w-[2px] h-3 rounded-full flex-shrink-0"
          style={{
            background: "rgb(17, 138, 203)",
            boxShadow: "0 0 5px rgba(17,138,203,0.5)",
          }}
          aria-hidden
        />
      )}
      <span
        className="font-display font-700 text-[10px] tracking-[0.18em] uppercase"
        style={{
          color: accent
            ? "rgba(14, 124, 181, 0.90)"
            : "rgba(62, 95, 130, 0.75)",
        }}
      >
        {label}
      </span>
    </div>
  );
}

function formatSimRemaining(remainSecs: number): string {
  if (remainSecs <= 0) return "Arrived";
  const h = Math.floor(remainSecs / 3600);
  const m = Math.floor((remainSecs % 3600) / 60);
  const s = Math.floor(remainSecs % 60);
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, "0")}s`;
  return `${s}s`;
}

function CoordCell({ axis, value }: { axis: "lat" | "lng"; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 px-1.5 py-1.5">
      <span
        className="label-tactical text-[8px]"
        style={{ color: "rgba(130, 165, 200, 0.70)" }}
      >
        {axis === "lat" ? "Latitude" : "Longitude"}
      </span>
      <span
        className="text-data text-[11px] font-medium tabular-nums"
        style={{ color: "rgba(14, 124, 181, 0.95)", letterSpacing: "-0.01em" }}
      >
        {value}
      </span>
    </div>
  );
}
