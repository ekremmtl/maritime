import PlaybackControls from "./PlaybackControls";
import TimelineScrubber from "./TimelineScrubber";
import TimeDisplay from "./TimeDisplay";

export default function TimelineBar() {
  return (
    <div
      className="absolute bottom-0 left-0 right-0 z-30 flex flex-wrap items-center gap-4 px-5 py-3"
      style={{
        background:
          "linear-gradient(0deg, rgba(8, 15, 34, 0.97) 0%, rgba(10, 18, 42, 0.96) 100%)",
        borderTop: "1px solid var(--color-chrome-border)",
        backdropFilter: "blur(20px) saturate(130%)",
        WebkitBackdropFilter: "blur(20px) saturate(130%)",
        boxShadow:
          "0 -1px 0 rgba(255,255,255,0.05), 0 -4px 20px rgba(0,0,0,0.30)",
      }}
      role="region"
      aria-label="Playback timeline"
    >
      <div className="flex justify-between gap-2">
        <PlaybackControls />

        <div
          className="w-px h-8 flex-shrink-0"
          style={{ background: "rgba(255, 255, 255, 0.10)" }}
          aria-hidden
        />

        <TimeDisplay />
      </div>

      <div
        className="w-px h-8 flex-shrink-0 hidden sm:block"
        style={{ background: "rgba(255, 255, 255, 0.10)" }}
        aria-hidden
      />

      <TimelineScrubber />

      <div
        className="w-px h-8 flex-shrink-0 hidden lg:block"
        style={{ background: "rgba(255, 255, 255, 0.10)" }}
        aria-hidden
      />

      <div className="hidden lg:flex items-center gap-2.5 flex-shrink-0" style={{ color: "rgba(150, 185, 215, 0.70)" }}>
        <a
          href="https://www.linkedin.com/in/ekrem-mutlu/"
          target="_blank"
          rel="noopener noreferrer"
          title="Mustafa Ekrem Mutlu — LinkedIn"
          className="flex items-center transition-opacity hover:opacity-100 opacity-70"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
          </svg>
        </a>
        <a
          href="https://github.com/ekremmtl/maritime"
          target="_blank"
          rel="noopener noreferrer"
          title="GitHub repository"
          className="flex items-center transition-opacity hover:opacity-100 opacity-70"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.63.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05a9.4 9.4 0 0 1 5 0c1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.26 10.26 0 0 0 22 12.25C22 6.58 17.52 2 12 2z" />
          </svg>
        </a>
      </div>
    </div>
  );
}
