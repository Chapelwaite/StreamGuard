const STATUS_MAP = {
  // Channel statuses
  ONLINE: {
    label: 'Online',
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    dot: 'bg-emerald-500',
  },
  OFFLINE: {
    label: 'Offline',
    text: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    dot: 'bg-red-500',
  },
  DEGRADED: {
    label: 'Degraded',
    text: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    dot: 'bg-amber-500',
  },
  UNKNOWN: {
    label: 'Unknown',
    text: 'text-slate-400',
    bg: 'bg-slate-500/10',
    border: 'border-slate-500/30',
    dot: 'bg-slate-500',
  },
  // Incident types
  TIMEOUT: {
    label: 'Timeout',
    text: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    dot: 'bg-red-500',
  },
  HTTP_ERROR: {
    label: 'HTTP Error',
    text: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    dot: 'bg-red-500',
  },
  INVALID_PLAYLIST: {
    label: 'Invalid Playlist',
    text: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    dot: 'bg-red-500',
  },
};

const SIZES = {
  sm: { pill: 'px-2 py-0.5 text-[11px] gap-1.5', dot: 'h-1.5 w-1.5' },
  md: { pill: 'px-2.5 py-1 text-xs gap-2', dot: 'h-2 w-2' },
  lg: { pill: 'px-3 py-1.5 text-sm gap-2', dot: 'h-2.5 w-2.5' },
};

const prettyFallback = (status) =>
  String(status)
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

export default function StatusBadge({ status, size = 'md' }) {
  const key = status ? String(status).toUpperCase() : 'UNKNOWN';
  const cfg = STATUS_MAP[key] || {
    ...STATUS_MAP.UNKNOWN,
    label: status ? prettyFallback(status) : STATUS_MAP.UNKNOWN.label,
  };
  const sz = SIZES[size] || SIZES.md;

  return (
    <span
      className={[
        'inline-flex items-center rounded-full border font-medium whitespace-nowrap',
        sz.pill,
        cfg.bg,
        cfg.text,
        cfg.border,
      ].join(' ')}
    >
      <span
        className={['rounded-full', sz.dot, cfg.dot].join(' ')}
        aria-hidden="true"
      />
      {cfg.label}
    </span>
  );
}
