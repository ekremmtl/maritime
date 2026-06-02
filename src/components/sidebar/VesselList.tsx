import { useState } from "react";
import { useDataStore } from "@/stores/useDataStore";
import { useUIStore } from "@/stores/useUIStore";
import { useTimelineStore } from "@/stores/useTimelineStore";
import { interpolateVesselState } from "@/utils/geo";
import { VESSEL_TYPE_LABELS, toCssRgba } from "@/utils/color";
import { cn } from "@/utils/cn";
import Badge from "@/components/ui/Badge";

export default function VesselList() {
  const vessels           = useDataStore((s) => s.vessels);
  const selectedVesselId  = useUIStore((s) => s.selectedVesselId);
  const selectVessel      = useUIStore((s) => s.selectVessel);
  const setGlobeFlyTarget = useUIStore((s) => s.setGlobeFlyTarget);
  const activeFilters     = useUIStore((s) => s.activeFilters);
  const soloVesselId      = useUIStore((s) => s.soloVesselId);
  const setSoloVessel     = useUIStore((s) => s.setSoloVessel);
  const currentTime       = useTimelineStore((s) => s.currentTime);

  const [query, setQuery] = useState('');

  const visible = vessels.filter(
    (v) =>
      activeFilters.types.includes(v.type) &&
      activeFilters.statuses.includes(v.status) &&
      (query === '' || v.name.toLowerCase().includes(query.toLowerCase())),
  );

  return (
    <div className="flex flex-col gap-0.5">

      <div className="px-3 pb-2">
        <div
          className="flex items-center gap-1.5 px-2 py-1 rounded"
          style={{
            background: 'rgba(255, 255, 255, 0.06)',
            border: '1px solid rgba(255, 255, 255, 0.09)',
          }}
        >
          <svg
            width="9" height="9" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2.5"
            strokeLinecap="round" aria-hidden
            style={{ color: 'rgba(74, 114, 142, 0.7)', flexShrink: 0 }}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search vessels…"
            className="flex-1 bg-transparent outline-none font-mono text-[10px]"
            style={{ color: 'var(--color-text-primary)' }}
            aria-label="Search vessels by name"
          />

          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label="Clear search"
              style={{ color: 'rgba(74, 114, 142, 0.7)', lineHeight: 1 }}
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div role="list" aria-label="Vessel list">
        {visible.map((vessel) => {
          const isSolo   = soloVesselId === vessel.id;
          const isDimmed = soloVesselId !== null && !isSolo;

          return (
            <div
              key={vessel.id}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded",
                "transition-all duration-150",
                vessel.id === selectedVesselId
                  ? "border"
                  : "border border-transparent",
              )}
              style={{
                ...(vessel.id === selectedVesselId
                  ? {
                      background: 'rgba(14, 124, 181, 0.09)',
                      borderColor: toCssRgba(vessel.color, 0.40),
                    }
                  : undefined),
                opacity: isDimmed ? 0.40 : 1,
              }}
              onMouseEnter={(e) => {
                if (vessel.id !== selectedVesselId) {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(14,124,181,0.06)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(14,124,181,0.22)';
                }
              }}
              onMouseLeave={(e) => {
                if (vessel.id !== selectedVesselId) {
                  (e.currentTarget as HTMLElement).style.background = '';
                  (e.currentTarget as HTMLElement).style.borderColor = 'transparent';
                }
              }}
              role="listitem"
            >
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: toCssRgba(vessel.color, 0.9) }}
                aria-hidden
              />

              <button
                className="text-xs font-display font-medium truncate flex-1 text-left"
                style={{ color: 'var(--color-text-primary)' }}
                onClick={() => {
                  const nextId = vessel.id === selectedVesselId ? null : vessel.id;
                  selectVessel(nextId);
                  if (nextId) {
                    const state = interpolateVesselState(vessel.trajectory, currentTime);
                    if (state) setGlobeFlyTarget({ lng: state.position[0], lat: state.position[1] });
                  }
                }}
                aria-selected={vessel.id === selectedVesselId}
                aria-label={`Select ${vessel.name}`}
              >
                {query ? <HighlightMatch text={vessel.name} query={query} /> : vessel.name}
              </button>

              {vessel.hasAlert && (
                <span
                  className="text-alert-critical text-[10px] animate-pulse-fast"
                  aria-label="Alert"
                >
                  ⚠
                </span>
              )}

              <Badge
                label={VESSEL_TYPE_LABELS[vessel.type]}
                type={vessel.type}
                size="sm"
                className={cn(
                  "transition-opacity duration-150",
                  vessel.id !== selectedVesselId && "opacity-50",
                )}
              />

              <button
                onClick={(e) => { e.stopPropagation(); setSoloVessel(vessel.id); }}
                className="flex-shrink-0 transition-colors duration-150"
                style={{ color: isSolo ? 'rgba(14,124,181,1)' : 'rgba(100,135,170,0.45)' }}
                title={isSolo ? 'Show all vessels' : 'Show only this vessel'}
                aria-label={isSolo ? 'Show all' : `Isolate ${vessel.name}`}
                aria-pressed={isSolo}
              >
                {isSolo ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {visible.length === 0 && (
        <p className="text-slate-600 text-xs px-3 py-2 text-center">
          {query ? `No vessels match "${query}"` : 'No vessels match current filters'}
        </p>
      )}
    </div>
  );
}
function HighlightMatch({ text, query }: { text: string; query: string }) {
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <>{text}</>;

  return (
    <>
      {text.slice(0, idx)}
      <span style={{ color: 'rgba(17, 138, 203, 0.95)', fontWeight: 700 }}>
        {text.slice(idx, idx + query.length)}
      </span>
      {text.slice(idx + query.length)}
    </>
  );
}
