import { useCallback, useEffect, useState } from 'react';
import {
  Tv,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Activity,
  Gauge,
  RefreshCw,
  Inbox,
} from 'lucide-react';

import dashboardApi from '../api/dashboardApi.js';
import incidentsApi from '../api/incidentsApi.js';
import { getApiErrorMessage } from '../api/axios.js';

import { useToast } from '../components/ui/Toast.jsx';
import { formatDate } from '../utils/formatDate.js';
import { formatIncidentDuration } from '../utils/formatDuration.js';

import StatCard from '../components/dashboard/StatCard.jsx';
import ChartCard from '../components/dashboard/ChartCard.jsx';
import DataTable from '../components/tables/DataTable.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Button from '../components/ui/Button.jsx';

import StatusDonutChart from '../components/charts/StatusDonutChart.jsx';
import IncidentsBarChart from '../components/charts/IncidentsBarChart.jsx';
import ResponseTimeLineChart from '../components/charts/ResponseTimeLineChart.jsx';
import UptimeRankingChart from '../components/charts/UptimeRankingChart.jsx';

const num = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

/** Pick the first defined value among the candidate keys of an object. */
const pick = (obj, keys, fallback = 0) => {
  if (!obj) return fallback;
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null) return obj[k];
  }
  return fallback;
};

function normalizeStats(raw) {
  const s = raw || {};
  const total = num(pick(s, ['totalChannels', 'total', 'channels']));
  const online = num(pick(s, ['onlineChannels', 'online']));
  const offline = num(pick(s, ['offlineChannels', 'offline']));
  const degraded = num(pick(s, ['degradedChannels', 'degraded']));
  const unknown = num(pick(s, ['unknownChannels', 'unknown']));
  const uptime = num(pick(s, ['avgUptime', 'avgUptimePercent', 'uptimePercent', 'uptime'], null));
  const responseMs = num(
    pick(s, ['avgResponseMs', 'avgResponseTime', 'avgResponseTimeMs', 'responseMs'], null),
  );

  return { total, online, offline, degraded, unknown, uptime, responseMs };
}

function normalizeCharts(raw) {
  const c = raw || {};

  // Status distribution donut.
  let statusDistribution = c.statusDistribution || c.statusBreakdown || null;
  if (!Array.isArray(statusDistribution)) {
    const src = c.statusCounts || c.statusDistribution || {};
    statusDistribution = ['ONLINE', 'OFFLINE', 'DEGRADED', 'UNKNOWN']
      .map((name) => ({ name, value: num(src[name] ?? src[name.toLowerCase()]) }))
      .filter((d) => d.value > 0);
  }

  const incidentsByDay = (c.incidentsByDay || c.incidentsOverTime || c.incidents || []).map((d) => ({
    date: d.date ?? d.day ?? d.label ?? '',
    count: num(d.count ?? d.value ?? d.incidents),
  }));

  const responseTimes = (
    c.responseTimes ||
    c.responseTimeOverTime ||
    c.avgResponseTimes ||
    []
  ).map((d) => ({
    date: d.date ?? d.day ?? d.label ?? '',
    avgMs: num(d.avgMs ?? d.ms ?? d.value ?? d.avgResponseMs),
  }));

  const uptimeRanking = (c.uptimeRanking || c.channelRanking || c.ranking || []).map((d) => ({
    name: d.name ?? d.channel ?? d.channelName ?? 'Unknown',
    incidents: num(d.incidents ?? d.incidentCount ?? d.count),
    uptimePercent: d.uptimePercent ?? d.uptime ?? null,
  }));

  return { statusDistribution, incidentsByDay, responseTimes, uptimeRanking };
}

function buildStatusDistribution(stats, fromCharts) {
  if (fromCharts && fromCharts.length > 0) return fromCharts;
  return [
    { name: 'ONLINE', value: stats.online },
    { name: 'OFFLINE', value: stats.offline },
    { name: 'DEGRADED', value: stats.degraded },
    { name: 'UNKNOWN', value: stats.unknown },
  ].filter((d) => d.value > 0);
}

export default function Dashboard() {
  const toast = useToast();

  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [incidents, setIncidents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [incidentsLoading, setIncidentsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) setRefreshing(true);
      else {
        setLoading(true);
        setIncidentsLoading(true);
      }
      setError(null);

      const results = await Promise.allSettled([
        dashboardApi.stats(),
        dashboardApi.charts(),
        incidentsApi.list({ limit: 8 }),
      ]);

      const [statsRes, chartsRes, incidentsRes] = results;

      if (statsRes.status === 'fulfilled') {
        setStats(normalizeStats(statsRes.value));
      }
      if (chartsRes.status === 'fulfilled') {
        setCharts(normalizeCharts(chartsRes.value));
      }
      if (incidentsRes.status === 'fulfilled') {
        const payload = incidentsRes.value;
        setIncidents(Array.isArray(payload) ? payload : payload?.data || []);
      }

      const firstError = results.find((r) => r.status === 'rejected');
      if (firstError) {
        const msg = getApiErrorMessage(firstError.reason);
        setError(msg);
        if (silent) toast.error(msg);
      }

      setLoading(false);
      setIncidentsLoading(false);
      setRefreshing(false);
    },
    [toast],
  );

  useEffect(() => {
    load();
  }, [load]);

  const handleRefresh = () => {
    load({ silent: true });
  };

  if (loading && !stats) {
    return <LoadingSpinner fullScreen label="Loading dashboard…" />;
  }

  const s = stats || normalizeStats(null);
  const c = charts || normalizeCharts(null);
  const statusDistribution = buildStatusDistribution(s, c.statusDistribution);

  const uptimeValue = s.uptime === null || s.uptime === undefined ? '—' : `${s.uptime.toFixed(1)}%`;
  const responseValue =
    s.responseMs === null || s.responseMs === undefined ? '—' : `${Math.round(s.responseMs)} ms`;

  const incidentColumns = [
    {
      key: 'startedAt',
      header: 'Start',
      render: (row) => (
        <span className="whitespace-nowrap text-slate-300">{formatDate(row.startedAt)}</span>
      ),
    },
    {
      key: 'channel',
      header: 'Channel',
      render: (row) => (
        <span className="font-medium text-slate-100">
          {row.channel?.name ?? row.channelName ?? '—'}
        </span>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row) => <StatusBadge status={row.type} size="sm" />,
    },
    {
      key: 'message',
      header: 'Error',
      className: 'max-w-xs',
      render: (row) => (
        <span className="block max-w-xs truncate text-slate-400" title={row.message || ''}>
          {row.message || '—'}
        </span>
      ),
    },
    {
      key: 'duration',
      header: 'Duration',
      render: (row) => (
        <span className="whitespace-nowrap text-slate-300">
          {formatIncidentDuration(row.startedAt, row.endedAt ?? row.resolvedAt ?? null)}
        </span>
      ),
    },
    {
      key: 'resolved',
      header: 'Resolved',
      align: 'center',
      render: (row) => {
        const resolved = Boolean(row.endedAt ?? row.resolvedAt ?? row.resolved);
        return resolved ? (
          <StatusBadge status="ONLINE" size="sm" />
        ) : (
          <StatusBadge status="OFFLINE" size="sm" />
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-100">Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Real-time monitoring for IPTV and live HLS streams.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={RefreshCw}
          loading={refreshing}
          onClick={handleRefresh}
        >
          Refresh
        </Button>
      </div>

      {error && !loading ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          icon={Tv}
          label="Total channels"
          value={s.total}
          helpText="All monitored streams"
          accent="brand"
          loading={loading}
        />
        <StatCard
          icon={CheckCircle2}
          label="Online"
          value={s.online}
          helpText="Healthy streams"
          accent="green"
          loading={loading}
        />
        <StatCard
          icon={XCircle}
          label="Offline"
          value={s.offline}
          helpText="Unreachable streams"
          accent="red"
          loading={loading}
        />
        <StatCard
          icon={AlertTriangle}
          label="Degraded"
          value={s.degraded}
          helpText="Partially impaired"
          accent="amber"
          loading={loading}
        />
        <StatCard
          icon={Gauge}
          label="Avg uptime"
          value={uptimeValue}
          helpText="Across all channels"
          accent="green"
          loading={loading}
        />
        <StatCard
          icon={Activity}
          label="Avg response"
          value={responseValue}
          helpText="Mean check latency"
          accent="brand"
          loading={loading}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard title="Status distribution" subtitle="Current channel health">
          <StatusDonutChart data={statusDistribution} />
        </ChartCard>

        <ChartCard title="Incidents over time" subtitle="Daily incident count">
          <IncidentsBarChart data={c.incidentsByDay} />
        </ChartCard>

        <ChartCard title="Average response time" subtitle="Check latency trend (ms)">
          <ResponseTimeLineChart data={c.responseTimes} dataKey="avgMs" />
        </ChartCard>

        <ChartCard title="Most incident-prone channels" subtitle="Incidents per channel">
          <UptimeRankingChart data={c.uptimeRanking} />
        </ChartCard>
      </div>

      {/* Recent incidents */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-100">Recent incidents</h2>
          <Button to="/incidents" variant="ghost" size="sm">
            View all
          </Button>
        </div>

        <DataTable
          columns={incidentColumns}
          data={incidents}
          loading={incidentsLoading}
          getRowKey={(row) => row.id ?? row._id}
          emptyState={
            <EmptyState
              icon={Inbox}
              title="No recent incidents"
              description="All monitored streams are healthy. Incidents will appear here as they occur."
            />
          }
        />
      </section>
    </div>
  );
}
