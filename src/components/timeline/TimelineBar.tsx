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
    </div>
  );
}
