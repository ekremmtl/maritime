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

      <footer
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 text-[10px] font-mono"
        style={{ color: "rgba(120, 155, 190, 0.65)", animation: "fadeIn 0.4s ease-out 1.4s both" }}
      >
        <span>
          © 2026{" "}
          <a
            href="https://www.linkedin.com/in/ekrem-mutlu/"
            target="_blank"
            rel="noopener noreferrer"
            title="Mustafa Ekrem Mutlu"
            className="transition-colors"
            style={{ color: "rgba(160, 195, 225, 0.85)" }}
          >
            Mustafa Ekrem Mutlu
          </a>
        </span>
        <span style={{ color: "rgba(80, 110, 145, 0.5)" }} aria-hidden>·</span>
        <a
          href="https://github.com/ekremmtl/maritime"
          target="_blank"
          rel="noopener noreferrer"
          title="GitHub repository"
          className="flex items-center gap-1 transition-colors"
          style={{ color: "rgba(160, 195, 225, 0.85)" }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.63.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05a9.4 9.4 0 0 1 5 0c1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.26 10.26 0 0 0 22 12.25C22 6.58 17.52 2 12 2z" />
          </svg>
          GitHub
        </a>
      </footer>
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
