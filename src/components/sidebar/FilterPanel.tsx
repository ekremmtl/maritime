import { useState } from "react";
import { useUIStore } from "@/stores/useUIStore";
import { useDataStore } from "@/stores/useDataStore";
import type { VesselType, VesselStatus } from "@/types/vessel";
import { VESSEL_TYPE_LABELS, VESSEL_STATUS_LABELS } from "@/utils/color";
import GlassCard from "@/components/ui/GlassCard";
import VesselList from "./VesselList";
import { cn } from "@/utils/cn";

const ALL_TYPES: VesselType[] = [
  "CONTAINER",
  "CARGO",
  "TANKER",
  "BULK_CARRIER",
  "PASSENGER",
  "NAVAL",
  "FISHING",
];

const ALL_STATUSES: VesselStatus[] = [
  "UNDERWAY",
  "ANCHORED",
  "MOORED",
  "RESTRICTED",
  "ALERT",
];

const LAYER_LABELS: Record<string, string> = {
  scatter: "Vessel Dots",
  icons: "Headings",
  trips: "Trails",
  paths: "Routes",
  heatmap: "Density Map",
  alerts: "Alert Rings",
};

function Toggle({
  checked,
  onChange,
  id,
}: {
  checked: boolean;
  onChange: () => void;
  id: string;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      id={id}
      onClick={onChange}
      className="toggle-switch"
      data-checked={checked ? "true" : "false"}
      tabIndex={0}
    />
  );
}

export default function FilterPanel({ hideLayers = false }: { hideLayers?: boolean }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<"vessels" | "filters">("vessels");

  const activeFilters = useUIStore((s) => s.activeFilters);
  const setFilterTypes = useUIStore((s) => s.setFilterTypes);
  const setFilterStatuses = useUIStore((s) => s.setFilterStatuses);
  const layerVisibility = useUIStore((s) => s.layerVisibility);
  const toggleLayerVisibility = useUIStore((s) => s.toggleLayerVisibility);
  const setLayerVisibility = useUIStore((s) => s.setLayerVisibility);
  const soloVesselId = useUIStore((s) => s.soloVesselId);
  const vessels = useDataStore((s) => s.vessels);

  const visibleCount = soloVesselId
    ? 1
    : vessels.filter(
        (v) =>
          activeFilters.types.includes(v.type) &&
          activeFilters.statuses.includes(v.status),
      ).length;

  const toggleType = (type: VesselType) => {
    const next = activeFilters.types.includes(type)
      ? activeFilters.types.filter((t) => t !== type)
      : [...activeFilters.types, type];
    setFilterTypes(next);
  };

  const toggleStatus = (status: VesselStatus) => {
    const next = activeFilters.statuses.includes(status)
      ? activeFilters.statuses.filter((s) => s !== status)
      : [...activeFilters.statuses, status];
    setFilterStatuses(next);
  };

  return (
    <div
      className="absolute top-16 left-4 z-20 flex flex-col gap-2"
      style={{ maxHeight: "calc(100vh - 140px)" }}
    >
      <GlassCard padding="none" className="overflow-hidden w-[244px]">
        <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderBottomColor: 'rgba(255,255,255,0.07)' }}>
          <div className="flex items-center gap-2">
            <span
              className="w-0.5 h-3.5 rounded-full bg-brand-hover/60"
              aria-hidden
            />
            <span
              className="font-display font-600 text-[11px] tracking-[0.15em] uppercase"
              style={{ color: "rgba(220, 232, 240, 0.85)" }}
            >
              Vessels
              <span
                className="ml-1.5 font-mono text-[10px] font-400 tracking-normal"
                style={{ color: "rgba(74, 114, 142, 0.8)" }}
              >
                ({visibleCount})
              </span>
            </span>
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-6 h-6 flex items-center justify-center rounded text-slate-500 hover:text-slate-300 transition-colors"
            aria-label={isExpanded ? "Collapse panel" : "Expand panel"}
            aria-expanded={isExpanded}
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              className={cn(
                "transition-transform duration-200",
                isExpanded ? "rotate-180" : "",
              )}
              aria-hidden
            >
              <polyline points="1,3 5,7 9,3" />
            </svg>
          </button>
        </div>

        {isExpanded && (
          <>
            <div className="flex border-b" style={{ borderBottomColor: 'rgba(255,255,255,0.07)' }} role="tablist">
              {(["vessels", "filters"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  role="tab"
                  aria-selected={activeTab === tab}
                  className={cn(
                    "flex-1 py-2 font-display font-600 text-[10px] uppercase tracking-[0.14em] transition-all duration-150 relative",
                    activeTab === tab
                      ? "text-cyber-cyan"
                      : "text-slate-600 hover:text-slate-500",
                  )}
                >
                  {tab}
                  {activeTab === tab && (
                    <span
                      className="absolute bottom-0 left-1/4 right-1/4 h-[2px] rounded-t-full"
                      style={{
                        background: "rgb(17, 138, 203)",
                        boxShadow: "0 0 6px rgba(17,138,203,0.45)",
                      }}
                      aria-hidden
                    />
                  )}
                </button>
              ))}
            </div>

            <div className="overflow-y-auto" style={{ maxHeight: "440px" }}>
              {activeTab === "vessels" ? (
                <div className="p-2">
                  <VesselList />
                </div>
              ) : (
                <div className="p-4 flex flex-col gap-5">
                  <FilterSection
                    title="Vessel Type"
                    allChecked={activeFilters.types.length === ALL_TYPES.length}
                    onToggleAll={() =>
                      setFilterTypes(
                        activeFilters.types.length === ALL_TYPES.length
                          ? []
                          : [...ALL_TYPES],
                      )
                    }
                  >
                    {ALL_TYPES.map((type) => (
                      <FilterRow
                        key={type}
                        id={`filter-type-${type}`}
                        label={VESSEL_TYPE_LABELS[type]}
                        checked={activeFilters.types.includes(type)}
                        onChange={() => toggleType(type)}
                      />
                    ))}
                  </FilterSection>

                  <div className="divider-glow" />

                  <FilterSection
                    title="Status"
                    allChecked={
                      activeFilters.statuses.length === ALL_STATUSES.length
                    }
                    onToggleAll={() =>
                      setFilterStatuses(
                        activeFilters.statuses.length === ALL_STATUSES.length
                          ? []
                          : [...ALL_STATUSES],
                      )
                    }
                  >
                    {ALL_STATUSES.map((status) => (
                      <FilterRow
                        key={status}
                        id={`filter-status-${status}`}
                        label={VESSEL_STATUS_LABELS[status]}
                        checked={activeFilters.statuses.includes(status)}
                        onChange={() => toggleStatus(status)}
                      />
                    ))}
                  </FilterSection>

                  {!hideLayers && (
                    <>
                      <div className="divider-glow" />

                      {(() => {
                        const layerKeys = Object.keys(
                          layerVisibility,
                        ) as (keyof typeof layerVisibility)[];
                        const allLayersOn = layerKeys.every(
                          (k) => layerVisibility[k],
                        );
                        return (
                          <FilterSection
                            title="Map Layers"
                            allChecked={allLayersOn}
                            onToggleAll={() =>
                              layerKeys.forEach((k) =>
                                setLayerVisibility(k, !allLayersOn),
                              )
                            }
                          >
                            {layerKeys.map((key) => (
                              <FilterRow
                                key={key}
                                id={`layer-${key}`}
                                label={LAYER_LABELS[key] ?? key}
                                checked={layerVisibility[key]}
                                onChange={() => toggleLayerVisibility(key)}
                              />
                            ))}
                          </FilterSection>
                        );
                      })()}
                    </>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </GlassCard>
    </div>
  );
}

function FilterSection({
  title,
  children,
  allChecked,
  onToggleAll,
}: {
  title: string;
  children: React.ReactNode;
  allChecked: boolean;
  onToggleAll: () => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2.5">
        <p className="label-tactical">{title}</p>
        <button
          onClick={onToggleAll}
          className="font-display text-[9px] font-600 tracking-[0.1em] uppercase transition-colors duration-150 px-1.5 py-0.5 rounded"
          style={
            allChecked
              ? {
                  color: "rgba(17, 138, 203, 0.85)",
                  border: "1px solid rgba(17,138,203,0.28)",
                  background: "rgba(0,74,145,0.12)",
                }
              : {
                  color: "rgba(74, 114, 142, 0.9)",
                  border: "1px solid rgba(28, 58, 88, 0.6)",
                  background: "transparent",
                }
          }
          aria-label={
            allChecked ? `Deselect all ${title}` : `Select all ${title}`
          }
        >
          {allChecked ? "None" : "All"}
        </button>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

function FilterRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label
      htmlFor={id}
      className="flex items-center justify-between gap-3 cursor-pointer group"
    >
      <span
        className={cn(
          "font-sans text-[11px] transition-colors duration-150 flex-1",
          checked
            ? "text-slate-300"
            : "text-slate-500 group-hover:text-slate-400",
        )}
      >
        {label}
      </span>
      <Toggle id={id} checked={checked} onChange={onChange} />
    </label>
  );
}
