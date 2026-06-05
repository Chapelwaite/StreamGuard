// Duration formatting helpers. Guard null/invalid -> '—'.

const DASH = '—';

// Compact duration from milliseconds: 'Nh Nm' / 'Nm Ns' / 'Ns'.
export function formatDuration(ms) {
  if (ms === null || ms === undefined || Number.isNaN(Number(ms))) return DASH;

  let totalSeconds = Math.floor(Number(ms) / 1000);
  if (totalSeconds < 0) totalSeconds = 0;

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

// Duration between startedAt and endedAt (uses now when endedAt is null).
// Returns the elapsed string; callers add 'Ongoing'/context as needed.
export function formatIncidentDuration(startedAt, endedAt) {
  if (startedAt === null || startedAt === undefined || startedAt === '') return DASH;

  const start = new Date(startedAt);
  if (Number.isNaN(start.getTime())) return DASH;

  let end;
  if (endedAt === null || endedAt === undefined || endedAt === '') {
    end = new Date();
  } else {
    end = new Date(endedAt);
    if (Number.isNaN(end.getTime())) return DASH;
  }

  const ms = end.getTime() - start.getTime();
  return formatDuration(ms < 0 ? 0 : ms);
}

export default { formatDuration, formatIncidentDuration };
