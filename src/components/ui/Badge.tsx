import type { VesselType, VesselStatus } from '@/types/vessel';
import type { AlertSeverity } from '@/types/alerts';
import { cn } from '@/utils/cn';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'type' | 'status' | 'severity';
  size?: 'sm' | 'md';
  type?: VesselType;
  status?: VesselStatus;
  severity?: AlertSeverity;
  className?: string;
}

const STATUS_STYLES: Record<VesselStatus, string> = {
  UNDERWAY: 'border-cyber-cyan text-cyber-cyan bg-cyber-cyan/10',
  ANCHORED: 'border-alert-warning text-alert-warning bg-alert-warning/10',
  MOORED: 'border-slate-500 text-slate-400 bg-slate-500/10',
  RESTRICTED: 'border-alert-critical text-alert-critical bg-alert-critical/10',
  ALERT: 'border-alert-critical text-alert-critical bg-alert-critical/15',
};

const TYPE_STYLES: Record<VesselType, string> = {
  CONTAINER: 'border-sky-500 text-sky-400 bg-sky-500/10',
  CARGO: 'border-emerald-500 text-emerald-400 bg-emerald-500/10',
  TANKER: 'border-amber-500 text-amber-400 bg-amber-500/10',
  BULK_CARRIER: 'border-orange-500 text-orange-400 bg-orange-500/10',
  PASSENGER: 'border-violet-500 text-violet-400 bg-violet-500/10',
  NAVAL: 'border-blue-500 text-blue-400 bg-blue-500/10',
  FISHING: 'border-lime-500 text-lime-400 bg-lime-500/10',
  TUG: 'border-rose-500 text-rose-400 bg-rose-500/10',
};

const SEVERITY_STYLES: Record<AlertSeverity, string> = {
  INFO: 'border-blue-500 text-blue-400 bg-blue-500/10',
  WARNING: 'border-alert-warning text-alert-warning bg-alert-warning/10',
  CRITICAL: 'border-alert-critical text-alert-critical bg-alert-critical/15 animate-pulse-fast',
};

export default function Badge({ label, type, status, severity, size = 'sm', className }: BadgeProps) {
  let styleClass = 'border-navy-600 text-slate-400 bg-navy-700/50';

  if (status) styleClass = STATUS_STYLES[status];
  else if (type) styleClass = TYPE_STYLES[type];
  else if (severity) styleClass = SEVERITY_STYLES[severity];

  return (
    <span
      className={cn(
        'inline-flex items-center font-mono font-semibold tracking-widest uppercase border rounded',
        size === 'sm' ? 'text-[9px] px-1.5 py-0.5' : 'text-[10px] px-2 py-1',
        styleClass,
        className,
      )}
    >
      {label}
    </span>
  );
}
