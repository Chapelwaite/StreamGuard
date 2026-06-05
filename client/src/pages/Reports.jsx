import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FileBarChart,
  Download,
  Tv,
  Activity,
  Gauge,
  CheckCircle2,
} from 'lucide-react';

import channelsApi from '../api/channelsApi.js';
import groupsApi from '../api/groupsApi.js';
import dashboardApi from '../api/dashboardApi.js';
import reportsApi from '../api/reportsApi.js';
import { getApiErrorMessage } from '../api/axios.js';
import { useToast } from '../components/ui/Toast.jsx';

import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import StatCard from '../components/dashboard/StatCard.jsx';

const CSV_COLUMNS = [
  { name: 'Date', desc: 'Calendar day of the check' },
  { name: 'Channel', desc: 'Channel display name' },
  { name: 'Group', desc: 'Group the channel belongs to' },
  { name: 'Status', desc: 'ONLINE / OFFLINE / DEGRADED / UNKNOWN' },
  { name: 'Response Time', desc: 'Measured response time in milliseconds' },
  { name: 'Error', desc: 'Error message, if any' },
  { name: 'Checked At', desc: 'Exact timestamp of the check' },
];

function formatUptime(value) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  return `${Number(value).toFixed(1)}%`;
}

function formatMs(value) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  return `${Math.round(Number(value))} ms`;
}

export default function Reports() {
  const { toast } = useToast();

  // Filters.
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [channelId, setChannelId] = useState('');
  const [groupId, setGroupId] = useState('');

  // Filter option sources.
  const [channels, setChannels] = useState([]);
  const [groups, setGroups] = useState([]);

  // Summary stats.
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [exporting, setExporting] = useState(false);

  const loadFilters = useCallback(async () => {
    try {
      const [channelsRes, groupsRes] = await Promise.all([
        channelsApi.list({ limit: 100 }),
        groupsApi.list(),
      ]);
      setChannels(Array.isArray(channelsRes?.data) ? channelsRes.data : []);
      setGroups(Array.isArray(groupsRes) ? groupsRes : []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load filter options'));
    }
  }, [toast]);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data = await dashboardApi.stats();
      setStats(data || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load summary stats'));
    } finally {
      setStatsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadFilters();
    loadStats();
  }, [loadFilters, loadStats]);

  const channelOptions = useMemo(
    () => [
      { value: '', label: 'All channels' },
      ...channels.map((c) => ({ value: String(c.id), label: c.name })),
    ],
    [channels]
  );

  const groupOptions = useMemo(
    () => [
      { value: '', label: 'All groups' },
      ...groups.map((g) => ({ value: String(g.id), label: g.name })),
    ],
    [groups]
  );

  const handleExport = async () => {
    setExporting(true);
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (channelId) params.channelId = channelId;
      if (groupId) params.groupId = groupId;
      await reportsApi.exportCsv(params);
      toast.success('CSV export started — check your downloads');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to export CSV'));
    } finally {
      setExporting(false);
    }
  };

  const totalChannels =
    stats?.totalChannels ?? stats?.channelCount ?? stats?.channels ?? null;
  const avgUptime =
    stats?.avgUptime ?? stats?.averageUptime ?? stats?.uptime ?? null;
  const avgResponse =
    stats?.avgResponseTime ??
    stats?.averageResponseTime ??
    stats?.responseTime ??
    null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Reports</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Export detailed check history as a CSV for offline analysis, SLA
          reporting, or sharing with your team. Use the filters below to scope
          the export.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          icon={Tv}
          label="Total channels"
          value={totalChannels ?? '—'}
          helpText="Channels currently monitored"
          accent="brand"
          loading={statsLoading}
        />
        <StatCard
          icon={CheckCircle2}
          label="Average uptime"
          value={formatUptime(avgUptime)}
          helpText="Across all channels"
          accent="green"
          loading={statsLoading}
        />
        <StatCard
          icon={Gauge}
          label="Avg response time"
          value={formatMs(avgResponse)}
          helpText="Mean check latency"
          accent="amber"
          loading={statsLoading}
        />
      </div>

      {/* Filters */}
      <div className="card p-5">
        <div className="mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4 text-brand-400" />
          <h2 className="text-sm font-semibold text-slate-200">Export filters</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="From"
            name="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <Input
            label="To"
            name="endDate"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          <Select
            label="Channel"
            name="channelId"
            value={channelId}
            onChange={(e) => setChannelId(e.target.value)}
            options={channelOptions}
          />
          <Select
            label="Group"
            name="groupId"
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            options={groupOptions}
          />
        </div>
      </div>

      {/* CSV columns + export */}
      <div className="card p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-brand-500/10 text-brand-400">
            <FileBarChart className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Check history export
            </h2>
            <p className="text-sm text-slate-400">
              The generated CSV includes the following columns:
            </p>
          </div>
        </div>

        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {CSV_COLUMNS.map((col) => (
            <li
              key={col.name}
              className="flex items-start gap-3 rounded-xl border border-surface-border bg-surface-light/40 p-3"
            >
              <code className="flex-none rounded bg-surface-light px-2 py-0.5 text-xs font-medium text-brand-300">
                {col.name}
              </code>
              <span className="text-sm text-slate-400">{col.desc}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-col items-stretch gap-3 border-t border-surface-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Export respects the filters selected above.
          </p>
          <Button
            size="lg"
            icon={Download}
            onClick={handleExport}
            loading={exporting}
          >
            Export CSV
          </Button>
        </div>
      </div>
    </div>
  );
}
