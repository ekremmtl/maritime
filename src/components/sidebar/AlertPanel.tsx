import { useState, useRef, useEffect } from "react";
import { useAlertStore } from "@/stores/useAlertStore";
import { useUIStore } from "@/stores/useUIStore";
import { alertSeverityToTextClass } from "@/utils/color";
import { cn } from "@/utils/cn";
import type { Alert } from "@/types/alerts";

const SEVERITY_COLORS = {
  CRITICAL: {
    border: "rgba(239, 68, 68, 0.35)",
    bg: "rgba(239, 68, 68, 0.06)",
    glow: "0 0 12px rgba(239,68,68,0.15)",
    dot: "bg-alert-critical",
    progress: "#ef4444",
  },
  WARNING: {
    border: "rgba(245, 158, 11, 0.35)",
    bg: "rgba(245, 158, 11, 0.06)",
    glow: "0 0 12px rgba(245,158,11,0.12)",
    dot: "bg-alert-warning",
    progress: "#f59e0b",
  },
  INFO: {
    border: "rgba(59, 130, 246, 0.35)",
    bg: "rgba(59, 130, 246, 0.06)",
    glow: "none",
    dot: "bg-blue-500",
    progress: "#3b82f6",
  },
};

const TYPE_ICONS: Record<Alert["type"], string> = {
  COLLISION_RISK: "⚡",
  SPEED_VIOLATION: "⚠",
  ZONE_BREACH: "🔴",
  ROUTE_DEVIATION: "↗",
  COMMS_LOSS: "📡",
};

const TYPE_LABELS: Record<Alert["type"], string> = {
  COLLISION_RISK: "Collision Risk",
  SPEED_VIOLATION: "Speed Violation",
  ZONE_BREACH: "Zone Breach",
  ROUTE_DEVIATION: "Route Deviation",
  COMMS_LOSS: "Comms Loss",
};

export default function AlertPanel({
  onGoToVessel,
}: {
  onGoToVessel?: (vesselId: string) => void;
}) {
  const isOpen = useUIStore((s) => s.isAlertPanelOpen);
  const closeAlertPanel = useUIStore((s) => s.closeAlertPanel);
  const selectVessel = useUIStore((s) => s.selectVessel);

  const activeAlerts = useAlertStore((s) => s.activeAlerts);
  const acknowledgeAlert = useAlertStore((s) => s.acknowledgeAlert);

  const criticalCount = activeAlerts.filter(
    (a) => a.severity === "CRITICAL",
  ).length;
  const warningCount = activeAlerts.filter(
    (a) => a.severity === "WARNING",
  ).length;

  const handleGoToVessel = (vesselId: string) => {
    if (onGoToVessel) {
      onGoToVessel(vesselId);
    } else {
      selectVessel(vesselId);
    }
  };

  return (
    <div
      className="absolute top-12 bottom-[67px] right-0 z-30 w-[340px] flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
      style={{
        transform: isOpen ? "translateX(0)" : "translateX(100%)",
        background: "rgba(10, 18, 42, 0.96)",
        borderLeft: "1px solid rgba(255, 255, 255, 0.08)",
        backdropFilter: "blur(16px)",
      }}
      role="complementary"
      aria-label="Alert notifications panel"
      aria-hidden={!isOpen}
    >
      <div
        className="flex items-center justify-between px-5 pt-5 pb-4 border-b flex-shrink-0"
        style={{ borderBottomColor: "rgba(255,255,255,0.07)" }}
      >
        <div className="flex items-center gap-2.5">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="rgba(14,124,181,0.85)"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <h2
            className="font-display font-semibold text-sm tracking-wider uppercase"
            style={{ color: "var(--color-text-primary)" }}
          >
            Alerts
          </h2>
          {activeAlerts.length > 0 && (
            <span className="text-[10px] font-mono text-slate-500">
              ({activeAlerts.length})
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {criticalCount > 0 && (
            <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded border border-alert-critical/40 bg-alert-critical/10 text-alert-critical">
              {criticalCount} CRIT
            </span>
          )}
          {warningCount > 0 && (
            <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded border border-alert-warning/40 bg-alert-warning/10 text-alert-warning">
              {warningCount} WARN
            </span>
          )}
          <button
            onClick={closeAlertPanel}
            className="text-slate-500 hover:text-slate-300 transition-colors p-1 rounded ml-1"
            aria-label="Close alert panel"
          >
            <svg
              width="13"
              height="13"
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
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-2">
        {activeAlerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 gap-3 py-12 text-center">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="rgba(51,65,85,0.6)"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <p className="text-slate-600 text-xs font-mono">No active alerts</p>
            <p className="text-slate-700 text-[10px]">
              Alerts appear as simulation progresses
            </p>
          </div>
        ) : (
          activeAlerts.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onGoToVessel={handleGoToVessel}
              onAcknowledge={acknowledgeAlert}
            />
          ))
        )}
      </div>

      <div
        className="h-0.5 w-full flex-shrink-0"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(14,124,181,0.30), transparent)",
        }}
      />
    </div>
  );
}
const DELETE_DURATION = 3000;

function AlertCard({
  alert,
  onGoToVessel,
  onAcknowledge,
}: {
  alert: Alert;
  onGoToVessel: (vesselId: string) => void;
  onAcknowledge: (id: string) => void;
}) {
  const colors = SEVERITY_COLORS[alert.severity];

  const [pending, setPending] = useState(false);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRef = useRef<number>(0);

  useEffect(
    () => () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    },
    [],
  );

  const startCountdown = () => {
    setPending(true);
    setProgress(0);
    startRef.current = Date.now();

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startRef.current;
      const pct = Math.min((elapsed / DELETE_DURATION) * 100, 100);
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(intervalRef.current!);
        onAcknowledge(alert.id);
      }
    }, 40); // ~25 fps — smooth enough for a progress bar
  };

  const cancelCountdown = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    setPending(false);
    setProgress(0);
  };

  const handleTrashClick = () => {
    if (pending) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      onAcknowledge(alert.id);
    } else {
      startCountdown();
    }
  };

  const secondsLeft = Math.ceil(Math.max(0, 3 - (progress / 100) * 3));

  return (
    <div
      className="relative rounded-lg border p-3 flex flex-col gap-2.5 overflow-hidden"
      style={{
        borderColor: colors.border,
        background: colors.bg,
        boxShadow: colors.glow,
      }}
    >
      {pending && (
        <div
          className="absolute bottom-0 left-0 h-[2px] rounded-b"
          style={{
            width: `${progress}%`,
            background: colors.progress,
            opacity: 0.85,
          }}
        />
      )}

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={cn(
              "text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded border uppercase tracking-widest",
              alertSeverityToTextClass(alert.severity),
              alert.severity === "CRITICAL"
                ? "border-alert-critical/40 bg-alert-critical/10"
                : alert.severity === "WARNING"
                  ? "border-alert-warning/40 bg-alert-warning/10"
                  : "border-blue-500/40 bg-blue-500/10",
            )}
          >
            {alert.severity}
          </span>
          <span className="text-[10px] font-mono text-slate-400">
            {TYPE_ICONS[alert.type]} {TYPE_LABELS[alert.type]}
          </span>
        </div>

        {/* Trash icon — 1st click starts 3s countdown, 2nd click = instant delete */}
        <button
          onClick={handleTrashClick}
          className={cn(
            "flex-shrink-0 p-1 rounded transition-colors",
            pending
              ? "text-red-400 hover:text-red-300"
              : "text-slate-600 hover:text-slate-400",
          )}
          aria-label={
            pending ? "Click again to delete immediately" : "Delete alert"
          }
          title={
            pending ? "Click again to delete immediately" : "Delete in 3 s…"
          }
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        <span
          className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", colors.dot)}
          aria-hidden
        />
        <span className="text-slate-200 text-xs font-display font-medium truncate">
          {alert.vesselName}
        </span>
      </div>

      <p className="text-[11px] text-slate-400 leading-snug">{alert.message}</p>

      {pending ? (
        <button
          onClick={cancelCountdown}
          className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded border text-[10px] font-mono
            border-slate-600/50 text-slate-400 hover:text-slate-200 hover:border-slate-500 transition-colors"
          aria-label="Cancel deletion"
        >
          <svg
            width="9"
            height="9"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
          Cancel
          <span
            style={{
              color: colors.progress,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            &nbsp;({secondsLeft}s)
          </span>
        </button>
      ) : (
        <button
          onClick={() => onGoToVessel(alert.vesselId)}
          className={cn(
            "flex items-center justify-center gap-1.5 w-full py-1.5 rounded border text-[10px] font-mono font-medium transition-all duration-150",
            alert.severity === "CRITICAL"
              ? "border-alert-critical/30 text-alert-critical hover:bg-alert-critical/10"
              : alert.severity === "WARNING"
                ? "border-alert-warning/30 text-alert-warning hover:bg-alert-warning/10"
                : "border-blue-500/30 text-blue-400 hover:bg-blue-500/10",
          )}
          aria-label={`Go to vessel ${alert.vesselName}`}
        >
          Go to vessel
          <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </button>
      )}
    </div>
  );
}
