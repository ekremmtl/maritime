import PlaybackControls from '@/components/timeline/PlaybackControls';
import TimelineScrubber from '@/components/timeline/TimelineScrubber';
import TimeDisplay from '@/components/timeline/TimeDisplay';

export default function GlobeHUD() {
  return (
    <div
      className="absolute bottom-0 left-0 right-0 z-30 flex items-center px-5 py-3 gap-4"
      style={{
        background: 'linear-gradient(0deg, rgba(8, 15, 34, 0.97) 0%, rgba(10, 18, 42, 0.96) 100%)',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        backdropFilter: 'blur(20px) saturate(130%)',
        WebkitBackdropFilter: 'blur(20px) saturate(130%)',
        boxShadow: '0 -1px 0 rgba(255,255,255,0.05), 0 -4px 20px rgba(0,0,0,0.30)',
      }}
    >
      <PlaybackControls />
      <div className="w-px h-8 flex-shrink-0" style={{ background: 'rgba(255,255,255,0.10)' }} aria-hidden />
      <TimeDisplay />
      <div className="w-px h-8 flex-shrink-0" style={{ background: 'rgba(255,255,255,0.10)' }} aria-hidden />
      <TimelineScrubber />
    </div>
  );
}
