// Maps channel statuses (ONLINE/OFFLINE/DEGRADED/UNKNOWN) and incident types
// (OFFLINE/DEGRADED/TIMEOUT/INVALID_PLAYLIST/HTTP_ERROR) to Tailwind classes.

const GREEN = {
  text: 'text-emerald-400',
  bg: 'bg-emerald-500/10',
  border: 'border-emerald-500/30',
  dot: 'bg-emerald-500',
  label: 'Online',
};

const RED = {
  text: 'text-red-400',
  bg: 'bg-red-500/10',
  border: 'border-red-500/30',
  dot: 'bg-red-500',
  label: 'Offline',
};

const AMBER = {
  text: 'text-amber-400',
  bg: 'bg-amber-500/10',
  border: 'border-amber-500/30',
  dot: 'bg-amber-500',
  label: 'Degraded',
};

const SLATE = {
  text: 'text-slate-400',
  bg: 'bg-slate-500/10',
  border: 'border-slate-500/30',
  dot: 'bg-slate-500',
  label: 'Unknown',
};

// Per-value label overrides (incident types get their own readable label).
const LABELS = {
  ONLINE: 'Online',
  OFFLINE: 'Offline',
  DEGRADED: 'Degraded',
  UNKNOWN: 'Unknown',
  TIMEOUT: 'Timeout',
  INVALID_PLAYLIST: 'Invalid Playlist',
  HTTP_ERROR: 'HTTP Error',
};

const COLOR_MAP = {
  ONLINE: GREEN,
  OFFLINE: RED,
  DEGRADED: AMBER,
  UNKNOWN: SLATE,
  TIMEOUT: RED,
  INVALID_PLAYLIST: RED,
  HTTP_ERROR: RED,
};

export function statusColor(status) {
  const key = String(status || '').toUpperCase();
  const base = COLOR_MAP[key] || SLATE;
  const label = LABELS[key] || (status ? String(status) : 'Unknown');
  return { ...base, label };
}

export function statusDot(status) {
  return statusColor(status).dot;
}

export default statusColor;
