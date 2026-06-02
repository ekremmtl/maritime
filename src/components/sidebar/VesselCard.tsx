interface VesselCardProps {
  label: string;
  value: string;
  unit?: string;
  
  highlight?: boolean;
}

export default function VesselCard({ label, value, unit, highlight }: VesselCardProps) {
  return (
    <div
      className="flex items-center justify-between py-1.5 relative"
      style={{
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
      }}
    >
      {highlight && (
        <span
          className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-4 rounded-full"
          style={{ background: 'rgba(17, 138, 203, 0.65)', boxShadow: '0 0 4px rgba(17,138,203,0.38)' }}
          aria-hidden
        />
      )}

      <span
        className="label-tactical text-[10px] pl-3"
        style={highlight ? { color: 'rgba(100, 160, 180, 0.85)' } : undefined}
      >
        {label}
      </span>

      <span
        className="text-data text-sm font-medium tabular-nums"
        style={{
          color: highlight ? 'rgb(14, 124, 181)' : 'var(--color-text-primary)',
          letterSpacing: '-0.01em',
        }}
      >
        {value}
        {unit && (
          <span
            className="ml-1 font-sans text-xs"
            style={{ color: 'rgba(74, 114, 142, 0.85)', fontWeight: 400 }}
          >
            {unit}
          </span>
        )}
      </span>
    </div>
  );
}
