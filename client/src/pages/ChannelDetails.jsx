import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  RefreshCw,
  Link2,
  Activity,
  Clock,
  CheckCircle2,
  Gauge,
  AlertTriangle,
  TriangleAlert,
  Timer,
  ListChecks,
} from 'lucide-react';

import channelsApi from '../api/channelsApi.js';
import { getApiErrorMessage } from '../api/axios.js';

import { formatDate, formatRelative } from '../utils/formatDate.js';
import { formatIncidentDuration } from '../utils/formatDuration.js';
import { statusDot } from '../utils/statusColor.js';

import { useToast } from '../components/ui/Toast.jsx';
import Button from '../components/ui/Button.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import DataTable from '../components/tables/DataTable.jsx';
import ChartCard from '../components/dashboard/ChartCard.jsx';
import ResponseTimeLineChart from '../components/charts/ResponseTimeLineChart.jsx';

function shortTime(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function avgResponse(checks) {
  const valid = (checks || [])
    .map((c) => c.responseTimeMs)
    .filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (valid.length === 0) return null;
  return Math.round(valid.reduce((a, b) => a + b, 0) / valid.length);
}

export default function ChannelDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [data, setData] = useState(null); // { channel, checks, incidents }
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  const load = useCallback(
    async ({ silent } = {}) => {
      if (!silent) setLoading(true);
      try {
        const res = await channelsApi.get(id);
        setData({
          channel: res?.channel ?? null,
          checks: Array.isArray(res?.checks) ? res.checks : [],
          incidents: Array.isArray(res?.incidents) ? res.incidents : [],
        });
      } catch (err) {
        toast.error(getApiErrorMessage(err));
        navigate('/channels', { replace: true });
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [id, navigate, toast]
  );

  useEffect(() => {
    load();
  }, [load]);

  const handleCheckNow = async () => {
    setChecking(true);
    try {
      const { check } = await channelsApi.checkNow(id);
      toast.success(`Check complete — ${check?.status || 'done'}`);
      await load({ silent: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setChecking(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading channel…" />;
  }

  if (!data?.channel) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Channel not found"
        description="This channel may have been removed."
        action={
          <Button to="/channels" icon={ArrowLeft}>
            Back to channels
          </Button>
        }
      />
    );
  }

  const { channel, checks, incidents } = data;

  // Checks come newest-first from the API; reverse for the time-series chart.
  const chartData = [...checks]
    .reverse()
    .filter((c) => typeof c.responseTimeMs === 'number')
    .map((c) => ({ date: shortTime(c.checkedAt), ms: c.responseTimeMs }));

  // Status timeline: oldest -> newest, last ~40 checks.
  const timeline = [...checks].slice(0, 40).reverse();

  const avgMs = avgResponse(checks);

  const stats = [
    {
      icon: Link2,
      label: 'Stream URL',
      value: (
        <span
          className="block truncate font-mono text-sm text-slate-200"
          title={channel.streamUrl}
        >
          {channel.streamUrl}
        </span>
      ),
    },
    {
      icon: Activity,
      label: 'Current status',
      value: <StatusBadge status={channel.status} />,
    },
    {
      icon: Clock,
      label: 'Last checked',
      value: formatRelative(channel.lastCheckedAt),
    },
    {
      icon: CheckCircle2,
      label: 'Last online',
      value: formatRelative(channel.lastOnlineAt),
    },
    {
      icon: Gauge,
      label: 'Uptime',
      value: channel.uptimePercent != null ? `${channel.uptimePercent}%` : '—',
    },
    {
      icon: Timer,
      label: 'Avg response time',
      value: avgMs != null ? `${avgMs} ms` : '—',
    },
    {
      icon: TriangleAlert,
      label: 'Total incidents',
      value: incidents.length,
    },
    {
      icon: AlertTriangle,
      label: 'Last error',
      value: (
        <span className="block truncate text-sm text-slate-200" title={channel.lastError || ''}>
          {channel.lastError || '—'}
        </span>
      ),
    },
  ];

  const checkColumns = [
    {
      key: 'checkedAt',
      header: 'Checked at',
      render: (row) => (
        <span className="whitespace-nowrap text-slate-300">
          {formatDate(row.checkedAt)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      key: 'responseTimeMs',
      header: 'Response',
      align: 'right',
      render: (row) => (
        <span className="tabular-nums text-slate-300">
          {row.responseTimeMs != null ? `${row.responseTimeMs} ms` : '—'}
        </span>
      ),
    },
    {
      key: 'httpStatus',
      header: 'HTTP',
      align: 'right',
      render: (row) => (
        <span className="tabular-nums text-slate-300">{row.httpStatus ?? '—'}</span>
      ),
    },
    {
      key: 'playlistValid',
      header: 'Playlist',
      render: (row) => (
        <span
          className={
            row.playlistValid ? 'text-emerald-400' : 'text-red-400'
          }
        >
          {row.playlistValid == null ? '—' : row.playlistValid ? 'Yes' : 'No'}
        </span>
      ),
    },
    {
      key: 'error',
      header: 'Error',
      render: (row) => (
        <span
          className="block max-w-[240px] truncate text-slate-400"
          title={row.error || ''}
        >
          {row.error || '—'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          {channel.logoUrl ? (
            <img
              src={channel.logoUrl}
              alt=""
              className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-surface-border"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : null}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold text-slate-100">{channel.name}</h1>
              <StatusBadge status={channel.status} />
            </div>
            <p className="mt-1 text-sm text-slate-400">
              {channel.group?.name || 'No group'}
              {channel.isActive === false && (
                <span className="ml-2 rounded-md bg-surface-light px-2 py-0.5 text-xs text-slate-400">
                  Paused
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            icon={ArrowLeft}
            to="/channels"
          >
            Back
          </Button>
          <Button
            variant="secondary"
            icon={Pencil}
            to={`/channels/${channel.id}/edit`}
          >
            Edit
          </Button>
          <Button icon={RefreshCw} loading={checking} onClick={handleCheckNow}>
            Check now
          </Button>
        </div>
      </div>

      {/* Info stat grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-500">
              <s.icon className="h-4 w-4" />
              {s.label}
            </div>
            <div className="mt-2 text-slate-100">
              {typeof s.value === 'string' || typeof s.value === 'number' ? (
                <span className="text-lg font-semibold">{s.value}</span>
              ) : (
                s.value
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard
          title="Response time"
          subtitle="Recent checks (ms)"
        >
          <ResponseTimeLineChart data={chartData} dataKey="ms" />
        </ChartCard>

        <ChartCard
          title="Status timeline"
          subtitle={`Last ${timeline.length} check${timeline.length === 1 ? '' : 's'}`}
        >
          {timeline.length === 0 ? (
            <div className="flex h-full w-full items-center justify-center text-sm text-slate-500">
              No checks recorded yet
            </div>
          ) : (
            <div className="flex h-full flex-col justify-center">
              <div className="flex flex-wrap items-end gap-1.5">
                {timeline.map((c) => (
                  <span
                    key={c.id ?? c.checkedAt}
                    title={`${c.status} • ${formatDate(c.checkedAt)}`}
                    className={[
                      'h-10 w-2.5 rounded-sm transition hover:opacity-80',
                      statusDot(c.status),
                    ].join(' ')}
                  />
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400">
                <LegendDot className="bg-emerald-500" label="Online" />
                <LegendDot className="bg-amber-500" label="Degraded" />
                <LegendDot className="bg-red-500" label="Offline" />
                <LegendDot className="bg-slate-500" label="Unknown" />
              </div>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Recent checks table */}
      <div>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-100">
          <ListChecks className="h-5 w-5 text-brand-400" />
          Recent checks
        </h2>
        <DataTable
          columns={checkColumns}
          data={checks}
          getRowKey={(row) => row.id ?? row.checkedAt}
          emptyState={
            <EmptyState
              icon={ListChecks}
              title="No checks yet"
              description="Run a manual check to start collecting health data for this channel."
              action={
                <Button icon={RefreshCw} loading={checking} onClick={handleCheckNow}>
                  Check now
                </Button>
              }
            />
          }
        />
      </div>

      {/* Recent incidents */}
      <div>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-100">
          <TriangleAlert className="h-5 w-5 text-amber-400" />
          Recent incidents
        </h2>
        {incidents.length === 0 ? (
          <div className="card p-6">
            <EmptyState
              icon={CheckCircle2}
              title="No incidents"
              description="This channel has had no recorded outages or degradations."
            />
          </div>
        ) : (
          <ul className="space-y-2">
            {incidents.map((inc) => (
              <li
                key={inc.id}
                className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <StatusBadge status={inc.type} size="sm" />
                  <div>
                    <p className="text-sm text-slate-200">
                      {inc.message || inc.type || 'Incident'}
                    </p>
                    <p className="text-xs text-slate-500">
                      Started {formatRelative(inc.startedAt)}
                      {inc.resolvedAt
                        ? ` • resolved ${formatRelative(inc.resolvedAt)}`
                        : ' • ongoing'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-0.5">
                  <span className="text-sm font-medium text-slate-200">
                    {formatIncidentDuration(inc.startedAt, inc.resolvedAt)}
                  </span>
                  <span
                    className={[
                      'text-xs',
                      inc.resolvedAt ? 'text-emerald-400' : 'text-amber-400',
                    ].join(' ')}
                  >
                    {inc.resolvedAt ? 'Resolved' : 'Ongoing'}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function LegendDot({ className, label }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={['h-2.5 w-2.5 rounded-full', className].join(' ')} />
      {label}
    </span>
  );
}
