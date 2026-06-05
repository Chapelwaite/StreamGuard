// Date formatting helpers. All guard against null/invalid input by returning '—'.

const DASH = '—';

function toDate(value) {
  if (value === null || value === undefined || value === '') return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

// e.g. 'Jun 5, 2026, 14:30'
export function formatDate(value) {
  const date = toDate(value);
  if (!date) return DASH;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

// e.g. 'Jun 5, 2026'
export function formatDateOnly(value) {
  const date = toDate(value);
  if (!date) return DASH;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

// e.g. 'just now' / '5m ago' / '3h ago' / '2d ago'
export function formatRelative(value) {
  const date = toDate(value);
  if (!date) return DASH;

  const diffMs = Date.now() - date.getTime();

  // Future dates (or clock skew) -> treat as just now.
  if (diffMs < 0) return 'just now';

  const seconds = Math.floor(diffMs / 1000);
  if (seconds < 60) return 'just now';

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default { formatDate, formatDateOnly, formatRelative };
