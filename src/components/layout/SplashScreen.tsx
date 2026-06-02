import { useEffect, useState } from "react";
import { useUIStore } from "@/stores/useUIStore";
import { useTimelineStore } from "@/stores/useTimelineStore";

interface SplashScreenProps {
  /** Controlled mode: provide to override store-based logic */
  visible?: boolean;
  onDone?: () => void;
}

const STATUS_MESSAGES = [
  "Initializing sensors...",
  "Loading vessel registry...",
  "Calibrating AIS decoder...",
  "Establishing maritime feed...",
  "Rendering geospatial layers...",
  "System ready.",
];

export default function SplashScreen({ visible: controlledVisible, onDone }: SplashScreenProps = {}) {
  const isControlled = controlledVisible !== undefined;

  const isSplashVisible = useUIStore((s) => s.isSplashVisible);
  const hideSplash      = useUIStore((s) => s.hideSplash);
  const setIsPlaying    = useTimelineStore((s) => s.setIsPlaying);

  const [phase, setPhase]           = useState<"visible" | "out">("visible");
  const [statusIdx, setStatusIdx]   = useState(0);
  const [loadProgress, setLoadProgress] = useState(0);

  // ── Controlled mode: react to visible going false ─────────────
  useEffect(() => {
    if (!isControlled) return;
    if (controlledVisible === false) {
      setLoadProgress(100);
      const fadeTimer  = setTimeout(() => setPhase("out"), 150);
      const doneTimer  = setTimeout(() => onDone?.(), 750);
      return () => { clearTimeout(fadeTimer); clearTimeout(doneTimer); };
    }
  }, [controlledVisible, isControlled, onDone]);

  // ── Controlled mode: message loop + progress to ~80% ──────────
  useEffect(() => {
    if (!isControlled || !controlledVisible) return;

    let idx = 0;
    const msgInterval = setInterval(() => {
      idx = (idx + 1) % STATUS_MESSAGES.length;
      setStatusIdx(idx);
    }, 500);

    const start = Date.now();
    let raf: number;
    const animate = () => {
      const t = Math.min((Date.now() - start) / 2000, 1);
      setLoadProgress((1 - Math.pow(1 - t, 3)) * 80);
      if (t < 1) raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => { clearInterval(msgInterval); cancelAnimationFrame(raf); };
  }, [isControlled, controlledVisible]);

  // ── Uncontrolled mode: existing timed behavior ─────────────────
  useEffect(() => {
    if (isControlled || !isSplashVisible) return;

    const msgInterval = setInterval(() => {
      setStatusIdx((i) => Math.min(i + 1, STATUS_MESSAGES.length - 1));
    }, 400);

    const start = Date.now();
    const DURATION = 2500;
    let raf: number;
    const animate = () => {
      const t = Math.min((Date.now() - start) / DURATION, 1);
      setLoadProgress((1 - Math.pow(1 - t, 3)) * 100);
      if (t < 1) raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    const fadeTimer   = setTimeout(() => setPhase("out"), 2800);
    const unmountTimer = setTimeout(() => {
      hideSplash();
      setIsPlaying(true);
    }, 3400);

    return () => {
      clearInterval(msgInterval);
      cancelAnimationFrame(raf);
      clearTimeout(fadeTimer);
      clearTimeout(unmountTimer);
    };
  }, [isSplashVisible, isControlled, hideSplash, setIsPlaying]);

  if (!isControlled && !isSplashVisible) return null;

  return (
    <div
      className={`
        absolute inset-0 z-50 flex flex-col items-center justify-center
        transition-opacity duration-500
        ${phase === "out" ? "opacity-0 pointer-events-none" : "opacity-100"}
      `}
      style={{ background: "#060d1a" }}
      role="status"
      aria-label="Loading maritime intelligence platform"
      aria-live="polite"
    >
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(6,182,212,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.05) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
        aria-hidden
      />

      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden style={{ zIndex: 1 }}>
        <div
          className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyber-cyan/20 to-transparent"
          style={{ animation: "scanLine 2.5s ease-in-out infinite" }}
        />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-6 px-8 text-center">
        <div className="w-72 flex flex-col gap-2" style={{ animation: "fadeIn 0.4s ease-out 1.2s both" }}>
          <p className="text-[11px] font-mono text-slate-500 h-4 transition-all duration-300">
            {STATUS_MESSAGES[statusIdx]}
          </p>

          <div className="flex items-center gap-3">
            <div className="h-0.5 bg-navy-700 rounded-full overflow-hidden flex-1">
              <div
                className="h-full rounded-full transition-none"
                style={{
                  width: `${loadProgress}%`,
                  background: "linear-gradient(90deg, rgba(6,182,212,0.6), rgb(6,182,212))",
                  boxShadow: "0 0 8px rgba(6,182,212,0.6)",
                }}
                role="progressbar"
                aria-valuenow={Math.round(loadProgress)}
                aria-valuemin={0}
                aria-valuemax={100}
              />
            </div>
            <span className="text-[9px] font-mono text-cyber-cyan/70">
              {Math.round(loadProgress)}%
            </span>
          </div>
        </div>
      </div>

      {(["tl", "tr", "bl", "br"] as const).map((corner) => (
        <CornerDecoration key={corner} position={corner} />
      ))}
    </div>
  );
}

function CornerDecoration({ position }: { position: "tl" | "tr" | "bl" | "br" }) {
  const posClass = { tl: "top-6 left-6", tr: "top-6 right-6", bl: "bottom-6 left-6", br: "bottom-6 right-6" }[position];
  const rotate   = { tl: "", tr: "rotate-90", bl: "-rotate-90", br: "rotate-180" }[position];

  return (
    <div className={`absolute ${posClass} ${rotate} opacity-30`} aria-hidden>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(6,182,212,0.6)" strokeWidth="1.5">
        <polyline points="0,12 0,0 12,0" />
      </svg>
    </div>
  );
}
