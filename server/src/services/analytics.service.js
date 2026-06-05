import prisma from '../config/prisma.js';

// Returns a 'YYYY-MM-DD' key for a given Date (UTC).
function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

// Builds an ordered list of the last `days` calendar days (UTC), oldest first,
// as 'YYYY-MM-DD' strings, and the UTC start Date of the earliest of them.
function lastNDays(days) {
  const keys = [];
  const now = new Date();
  // Anchor to UTC midnight of today.
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    keys.push(dateKey(d));
  }
  const start = new Date(today);
  start.setUTCDate(today.getUTCDate() - (days - 1));
  return { keys, start };
}

// Aggregated counts + averages for the dashboard stats cards.
export async function getDashboardStats(userId) {
  const grouped = await prisma.channel.groupBy({
    by: ['status'],
    where: { userId },
    _count: { _all: true },
  });

  const counts = { ONLINE: 0, OFFLINE: 0, DEGRADED: 0, UNKNOWN: 0 };
  let totalChannels = 0;
  for (const row of grouped) {
    const n = row._count._all;
    counts[row.status] = n;
    totalChannels += n;
  }

  const uptimeAgg = await prisma.channel.aggregate({
    where: { userId },
    _avg: { uptimePercent: true },
  });
  const averageUptime =
    uptimeAgg._avg.uptimePercent === null || uptimeAgg._avg.uptimePercent === undefined
      ? 0
      : Math.round(uptimeAgg._avg.uptimePercent * 10) / 10;

  const responseAgg = await prisma.channel.aggregate({
    where: { userId, lastResponseTimeMs: { not: null } },
    _avg: { lastResponseTimeMs: true },
  });
  const averageResponseTime =
    responseAgg._avg.lastResponseTimeMs === null || responseAgg._avg.lastResponseTimeMs === undefined
      ? 0
      : Math.round(responseAgg._avg.lastResponseTimeMs);

  return {
    totalChannels,
    onlineChannels: counts.ONLINE,
    offlineChannels: counts.OFFLINE,
    degradedChannels: counts.DEGRADED,
    unknownChannels: counts.UNKNOWN,
    averageUptime,
    averageResponseTime,
  };
}

// Chart datasets for the dashboard, all scoped to the user's channels.
export async function getDashboardCharts(userId) {
  // --- statusSummary ---
  const grouped = await prisma.channel.groupBy({
    by: ['status'],
    where: { userId },
    _count: { _all: true },
  });
  const statusCounts = { ONLINE: 0, OFFLINE: 0, DEGRADED: 0, UNKNOWN: 0 };
  for (const row of grouped) {
    statusCounts[row.status] = row._count._all;
  }
  const statusSummary = [
    { name: 'ONLINE', value: statusCounts.ONLINE },
    { name: 'OFFLINE', value: statusCounts.OFFLINE },
    { name: 'DEGRADED', value: statusCounts.DEGRADED },
    { name: 'UNKNOWN', value: statusCounts.UNKNOWN },
  ];

  const { keys, start } = lastNDays(14);

  // --- incidentsPerDay (last 14 days) ---
  const incidents = await prisma.incident.findMany({
    where: {
      startedAt: { gte: start },
      channel: { userId },
    },
    select: { startedAt: true },
  });
  const incidentCounts = new Map(keys.map((k) => [k, 0]));
  for (const inc of incidents) {
    const k = dateKey(new Date(inc.startedAt));
    if (incidentCounts.has(k)) {
      incidentCounts.set(k, incidentCounts.get(k) + 1);
    }
  }
  const incidentsPerDay = keys.map((date) => ({ date, count: incidentCounts.get(date) || 0 }));

  // --- responseTimeOverTime (last 14 days, avg StreamCheck.responseTimeMs) ---
  const checks = await prisma.streamCheck.findMany({
    where: {
      checkedAt: { gte: start },
      responseTimeMs: { not: null },
      channel: { userId },
    },
    select: { checkedAt: true, responseTimeMs: true },
  });
  const sums = new Map(keys.map((k) => [k, { total: 0, n: 0 }]));
  for (const c of checks) {
    const k = dateKey(new Date(c.checkedAt));
    const bucket = sums.get(k);
    if (bucket) {
      bucket.total += c.responseTimeMs;
      bucket.n += 1;
    }
  }
  const responseTimeOverTime = keys.map((date) => {
    const bucket = sums.get(date);
    const avgMs = bucket && bucket.n > 0 ? Math.round(bucket.total / bucket.n) : 0;
    return { date, avgMs };
  });

  // --- topUnstableChannels (top 5 by incident count) ---
  const incidentGroups = await prisma.incident.groupBy({
    by: ['channelId'],
    where: { channel: { userId } },
    _count: { _all: true },
    orderBy: { _count: { channelId: 'desc' } },
    take: 5,
  });
  const channelIds = incidentGroups.map((g) => g.channelId);
  const channelMap = new Map();
  if (channelIds.length > 0) {
    const channels = await prisma.channel.findMany({
      where: { id: { in: channelIds }, userId },
      select: { id: true, name: true, uptimePercent: true },
    });
    for (const ch of channels) {
      channelMap.set(ch.id, ch);
    }
  }
  const topUnstableChannels = incidentGroups
    .filter((g) => channelMap.has(g.channelId))
    .map((g) => {
      const ch = channelMap.get(g.channelId);
      return {
        id: ch.id,
        name: ch.name,
        incidents: g._count._all,
        uptimePercent: ch.uptimePercent,
      };
    });

  return {
    statusSummary,
    incidentsPerDay,
    responseTimeOverTime,
    topUnstableChannels,
  };
}

export default { getDashboardStats, getDashboardCharts };
