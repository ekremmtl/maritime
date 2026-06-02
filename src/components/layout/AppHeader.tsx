import { useCallback, useEffect, useState } from "react";
import { useDataStore } from "@/stores/useDataStore";
import { useUIStore } from "@/stores/useUIStore";
import { useAlertStore } from "@/stores/useAlertStore";
import { usePerformance } from "@/hooks/usePerformance";

interface AppHeaderProps {
  view: "2d" | "3d";
  onSwitchView: () => void;
  onScreenshot?: () => void;
}

function useLiveTime() {
  const [time, setTime] = useState(() => {
    const now = new Date();
    return {
      time: now.toISOString().slice(11, 19) + " UTC",
      date: now.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };
  });
  useEffect(() => {
    const id = setInterval(() => {
      const now = new Date();
      setTime({
        time: now.toISOString().slice(11, 19) + " UTC",
        date: now.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function AppHeader({
  view,
  onSwitchView,
  onScreenshot,
}: AppHeaderProps) {
  const isLoading = useDataStore((s) => s.isLoading);
  const streamStatus = useDataStore((s) => s.streamStatus);
  const toggleAlertPanel = useUIStore((s) => s.toggleAlertPanel);
  const isAlertPanelOpen = useUIStore((s) => s.isAlertPanelOpen);
  const activeAlerts = useAlertStore((s) => s.activeAlerts);
  const hasCritical = activeAlerts.some((a) => a.severity === "CRITICAL");
  const liveTime = useLiveTime();
  const { fps, frameTime, heapUsedMB, heapTotalMB } = usePerformance();
  const fpsColor =
    fps >= 55
      ? "rgba(34,197,94,0.85)"
      : fps >= 40
        ? "rgba(245,158,11,0.85)"
        : "rgba(239,68,68,0.85)";
  const layerCount = Object.values(useUIStore((s) => s.layerVisibility)).filter(
    Boolean,
  ).length;

  const streamColor =
    streamStatus === "connected"
      ? "rgba(34,197,94,0.85)"
      : streamStatus === "reconnecting"
        ? "rgba(245,158,11,0.85)"
        : streamStatus === "error"
          ? "rgba(239,68,68,0.85)"
          : "rgba(148,163,184,0.60)";

  const streamLabel =
    streamStatus === "connected"
      ? "LIVE"
      : streamStatus === "reconnecting"
        ? "RECONNECTING"
        : streamStatus === "error"
          ? "ERROR"
          : "CONNECTING";

  const handleScreenshot = useCallback(() => {
    if (onScreenshot) {
      onScreenshot();
      return;
    }
    const mapRef = (window as unknown as Record<string, unknown>).__mapRef as
      | { current?: { getCanvas?: () => HTMLCanvasElement } }
      | undefined;
    const canvas =
      mapRef?.current?.getCanvas?.() ?? document.querySelector("canvas");
    if (!canvas) return;
    const filename = `maritime-intel-${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.png`;
    try {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      }, "image/png");
    } catch (err) {
      console.warn("Screenshot failed:", err);
    }
  }, [onScreenshot]);

  return (
    <div
      className="absolute top-0 left-0 right-0 z-30 h-12 flex items-center justify-between gap-3 px-4"
      style={{
        background:
          "linear-gradient(180deg, rgba(10, 18, 42, 0.98) 0%, rgba(8, 15, 34, 0.97) 100%)",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        backdropFilter: "blur(20px) saturate(130%)",
        WebkitBackdropFilter: "blur(20px) saturate(130%)",
        boxShadow:
          "0 1px 0 rgba(255,255,255,0.05), 0 4px 24px rgba(0,0,0,0.35)",
      }}
      role="banner"
    >
      <div className="flex items-center gap-2.5 flex-shrink-0">
        <h1
          className="font-display font-700 text-[13px] tracking-[0.14em] uppercase leading-none"
          style={{ color: "rgba(220, 235, 250, 0.92)" }}
        >
          Maritime
        </h1>
        <span
          className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 font-display text-[9px] font-600 tracking-[0.10em] uppercase rounded"
          style={{
            border: `1px solid ${streamColor.replace("0.85", "0.28")}`,
            color: streamColor,
            background: streamColor.replace("0.85", "0.08"),
          }}
          title="AIS Stream status"
        >
          <span className="relative flex w-1.5 h-1.5" aria-hidden>
            {streamStatus === "connected" && (
              <span
                className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60"
                style={{ background: streamColor }}
              />
            )}
            <span
              className="relative inline-flex rounded-full w-1.5 h-1.5"
              style={{
                background: streamColor,
                boxShadow: `0 0 5px ${streamColor.replace("0.85", "0.55")}`,
              }}
            />
          </span>
          {streamLabel}
        </span>
        <div className="hidden sm:flex items-center gap-1.5 group relative">
          <span
            className="font-mono text-[10px] font-semibold tabular-nums"
            style={{ color: fpsColor }}
          >
            {fps} FPS
          </span>
          <svg
            width="11"
            height="11"
            viewBox="0 0 16 16"
            fill="none"
            className="cursor-default flex-shrink-0 text-white/80"
            aria-hidden
          >
            <circle
              cx="8"
              cy="8"
              r="7"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <line
              x1="8"
              y1="7"
              x2="8"
              y2="11"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="8" cy="5" r="0.8" fill="currentColor" />
          </svg>
          <div
            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50
                        invisible opacity-0 group-hover:visible group-hover:opacity-100
                        transition-opacity duration-150 pointer-events-none"
            style={{ minWidth: "148px" }}
          >
            <div className="flex justify-center mb-0.5">
              <div className="w-2 h-1.5 overflow-hidden">
                <div
                  className="w-2 h-2 rotate-45 -translate-y-1 mx-auto"
                  style={{
                    background: "rgba(6,12,28,0.95)",
                    border: "1px solid rgba(255,255,255,0.10)",
                  }}
                />
              </div>
            </div>
            <div
              className="rounded-lg px-3 py-2.5 flex flex-col gap-1.5"
              style={{
                background: "rgba(6, 12, 28, 0.95)",
                border: "1px solid rgba(255,255,255,0.10)",
                boxShadow: "0 8px 24px rgba(0,0,0,0.50)",
              }}
            >
              <PerfRow
                label="Frame"
                value={`${frameTime} ms`}
                color={fpsColor}
              />
              <PerfRow label="Layers" value={`${layerCount} active`} />
              <PerfRow label="Draw" value={`~${layerCount * 3 + 4} calls`} />
              {heapTotalMB > 0 && (
                <PerfRow
                  label="Heap"
                  value={`${heapUsedMB} / ${heapTotalMB} MB`}
                  color={
                    heapUsedMB / heapTotalMB > 0.75
                      ? "rgba(239,68,68,0.85)"
                      : "rgba(148,180,215,0.85)"
                  }
                />
              )}
              <PerfRow label="Renderer" value="WebGL2" />
            </div>
          </div>
        </div>
        {isLoading && (
          <div
            className="flex items-center gap-1.5 font-mono text-[9px]"
            style={{ color: "rgba(245, 158, 11, 0.8)" }}
          >
            <span
              className="w-1 h-1 rounded-full bg-alert-warning animate-pulse"
              aria-hidden
            />
            Loading...
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 flex-shrink-0">
        <HeaderIconBtn
          onClick={handleScreenshot}
          aria-label="Download screenshot"
          title="Screenshot"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
            <circle cx="12" cy="13" r="4" />
          </svg>
        </HeaderIconBtn>

        <button
          onClick={toggleAlertPanel}
          className="relative flex items-center justify-center w-8 h-8 rounded transition-all duration-150"
          style={
            isAlertPanelOpen
              ? {
                  background: "rgba(0, 74, 145, 0.18)",
                  border: "1px solid rgba(14,124,181,0.50)",
                  color: "rgb(17, 138, 203)",
                  boxShadow: "0 0 10px rgba(14,124,181,0.18)",
                }
              : {
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.10)",
                  color: "var(--color-text-secondary)",
                }
          }
          aria-label={`Alerts — ${activeAlerts.length} active`}
          aria-pressed={isAlertPanelOpen}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          {activeAlerts.length > 0 && (
            <span
              className="absolute -top-1 -right-1 min-w-[14px] h-[14px] flex items-center justify-center text-[8px] font-mono font-bold rounded-full px-0.5"
              style={
                hasCritical
                  ? {
                      background: "rgb(239, 68, 68)",
                      color: "white",
                      animation: "pulse 1s cubic-bezier(0.4,0,0.6,1) infinite",
                      boxShadow: "0 0 6px rgba(239,68,68,0.55)",
                    }
                  : {
                      background: "rgb(245, 158, 11)",
                      color: "rgba(0,0,0,0.85)",
                    }
              }
              aria-hidden
            >
              {activeAlerts.length}
            </span>
          )}
        </button>

        <button
          onClick={onSwitchView}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded transition-all duration-150"
          style={{
            border: "1px solid rgba(255, 255, 255, 0.10)",
            background: "rgba(255, 255, 255, 0.05)",
            color: "var(--color-text-secondary)",
            fontSize: "10px",
            fontWeight: 600,
            letterSpacing: "0.08em",
            fontFamily: "'Source Sans Pro', sans-serif",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(14,124,181,0.12)";
            e.currentTarget.style.borderColor = "rgba(14,124,181,0.45)";
            e.currentTarget.style.color = "rgba(26,143,200,0.95)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.05)";
            e.currentTarget.style.borderColor = "rgba(255,255,255,0.10)";
            e.currentTarget.style.color = "var(--color-text-secondary)";
          }}
          aria-label={
            view === "2d"
              ? "Switch to 3D globe view"
              : "Switch to flat map view"
          }
        >
          {view === "2d" ? (
            <>
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              3D Globe
            </>
          ) : (
            <>
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden
              >
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <line x1="3" y1="9" x2="21" y2="9" />
                <line x1="3" y1="15" x2="21" y2="15" />
                <line x1="9" y1="3" x2="9" y2="21" />
                <line x1="15" y1="3" x2="15" y2="21" />
              </svg>
              Flat Map
            </>
          )}
        </button>

        <div
          className="w-px h-5 flex-shrink-0"
          style={{ background: "rgba(255,255,255,0.10)" }}
          aria-hidden
        />

        <div className="flex items-center gap-2 flex-shrink-0">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
            style={{
              background:
                "linear-gradient(135deg, rgba(14,124,181,0.70), rgba(26,143,200,0.50))",
              border: "1px solid rgba(14,124,181,0.40)",
            }}
          >
            <span
              className="font-display font-700 text-[11px]"
              style={{ color: "rgba(220,235,250,0.95)" }}
            >
              O
            </span>
          </div>
          <div className="hidden lg:flex flex-col leading-none">
            <span
              className="font-display font-600 text-[11px]"
              style={{ color: "rgba(215,230,248,0.90)" }}
            >
              Operator
            </span>
            <span
              className="font-mono text-[9px] mt-0.5"
              style={{ color: "rgba(100,135,170,0.60)" }}
            >
              Admin
            </span>
          </div>
        </div>

        <div
          className="w-px h-5 flex-shrink-0 hidden lg:block"
          style={{ background: "rgba(255,255,255,0.10)" }}
          aria-hidden
        />

        <div className="hidden lg:flex flex-col items-end leading-none gap-0.5 flex-shrink-0">
          <span
            className="font-mono text-[11px] tabular-nums font-semibold"
            style={{ color: "rgba(210,228,250,0.88)" }}
          >
            {liveTime.time}
          </span>
          <span
            className="font-mono text-[9px] tabular-nums"
            style={{ color: "rgba(100,135,170,0.60)" }}
          >
            {liveTime.date}
          </span>
        </div>
      </div>
    </div>
  );
}

function PerfRow({
  label,
  value,
  color = "rgba(148,180,215,0.85)",
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="font-display text-[9px] font-600 tracking-[0.12em] text-white">
        {label}
      </span>
      <span className="font-mono text-[10px] tabular-nums" style={{ color }}>
        {value}
      </span>
    </div>
  );
}

function HeaderIconBtn({
  onClick,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center w-8 h-8 rounded transition-all duration-150"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.10)",
        color: "var(--color-text-secondary)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "rgba(14,124,181,0.45)";
        e.currentTarget.style.color = "rgba(26,143,200,0.90)";
        e.currentTarget.style.background = "rgba(14,124,181,0.12)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.10)";
        e.currentTarget.style.color = "var(--color-text-secondary)";
        e.currentTarget.style.background = "rgba(255,255,255,0.05)";
      }}
      {...props}
    >
      {children}
    </button>
  );
}
