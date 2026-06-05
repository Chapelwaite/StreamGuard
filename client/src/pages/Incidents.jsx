import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Search,
  Download,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import incidentsApi from '../api/incidentsApi.js';
import reportsApi from '../api/reportsApi.js';
import { getApiErrorMessage } from '../api/axios.js';
import { useToast } from '../components/ui/Toast.jsx';
import useDebounce from '../hooks/useDebounce.js';

import { formatDate } from '../utils/formatDate.js';
import { formatIncidentDuration } from '../utils/formatDuration.js';

import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Modal from '../components/ui/Modal.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import DataTable from '../components/tables/DataTable.jsx';

const PAGE_SIZE = 12;

const TYPE_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'OFFLINE', label: 'Offline' },
  { value: 'DEGRADED', label: 'Degraded' },
  { value: 'TIMEOUT', label: 'Timeout' },
  { value: 'INVALID_PLAYLIST', label: 'Invalid playlist' },
  { value: 'HTTP_ERROR', label: 'HTTP error' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'false', label: 'Unresolved' },
  { value: 'true', label: 'Resolved' },
];

function ResolvedBadge({ resolved }) {
  return resolved ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Resolved
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-400">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
      Ongoing
    </span>
  );
}

function DetailRow({ label, children }) {
  return (
    <div className="grid grid-cols-1 gap-1 py-2 sm:grid-cols-3 sm:gap-3">
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="text-sm text-slate-200 sm:col-span-2">{children}</dd>
    </div>
  );
}

export default function Incidents() {
  const { toast } = useToast();

  // Filters.
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [resolved, setResolved] = useState(''); // '', 'true', 'false'
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 400);

  // Data.
  const [incidents, setIncidents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState(null);
  const [exporting, setExporting] = useState(false);

  // Reset to page 1 whenever a filter changes.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, type, resolved, startDate, endDate]);

  const fetchIncidents = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: PAGE_SIZE,
      };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (type) params.type = type;
      if (resolved !== '') params.isResolved = resolved;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await incidentsApi.list(params);
      setIncidents(Array.isArray(res?.data) ? res.data : []);
      setPagination(
        res?.pagination || {
          page,
          totalPages: 1,
          total: Array.isArray(res?.data) ? res.data.length : 0,
        }
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load incidents'));
      setIncidents([]);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, type, resolved, startDate, endDate, toast]);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      await reportsApi.exportCsv(params);
      toast.success('CSV export started');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to export CSV'));
    } finally {
      setExporting(false);
    }
  };

  const columns = useMemo(
    () => [
      {
        key: 'startedAt',
        header: 'Start',
        render: (row) => (
          <span className="whitespace-nowrap text-slate-300">
            {formatDate(row.startedAt)}
          </span>
        ),
      },
      {
        key: 'endedAt',
        header: 'End',
        render: (row) => (
          <span className="whitespace-nowrap text-slate-400">
            {row.endedAt ? formatDate(row.endedAt) : '—'}
          </span>
        ),
      },
      {
        key: 'channel',
        header: 'Channel',
        render: (row) => (
          <span className="font-medium text-slate-100">
            {row.channel?.name || '—'}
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
        className: 'max-w-[18rem]',
        render: (row) => (
          <span className="block truncate text-slate-400" title={row.message || ''}>
            {row.message?.trim() ? row.message : '—'}
          </span>
        ),
      },
      {
        key: 'duration',
        header: 'Duration',
        render: (row) => (
          <span className="whitespace-nowrap text-slate-300">
            {formatIncidentDuration(row.startedAt, row.endedAt)}
          </span>
        ),
      },
      {
        key: 'resolved',
        header: 'Resolved',
        render: (row) => <ResolvedBadge resolved={Boolean(row.isResolved)} />,
      },
    ],
    []
  );

  const totalPages = Math.max(1, pagination.totalPages || 1);
  const canPrev = page > 1;
  const canNext = page < totalPages;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Incidents</h1>
          <p className="mt-1 text-sm text-slate-400">
            Every detected outage, degradation and error across your streams.
          </p>
        </div>
        <Button
          variant="outline"
          icon={Download}
          onClick={handleExport}
          loading={exporting}
        >
          Export CSV
        </Button>
      </div>

      {/* Filter bar */}
      <div className="card p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Input
            label="Search"
            name="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Channel or message…"
            icon={Search}
            className="lg:col-span-1"
          />
          <Select
            label="Type"
            name="type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            options={TYPE_OPTIONS}
          />
          <Select
            label="Status"
            name="resolved"
            value={resolved}
            onChange={(e) => setResolved(e.target.value)}
            options={STATUS_OPTIONS}
          />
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
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <DataTable
          columns={columns}
          data={incidents}
          loading={loading}
          getRowKey={(row) => row.id}
          onRowClick={(row) => setSelected(row)}
          emptyState={
            <EmptyState
              icon={AlertTriangle}
              title="No incidents found"
              description="Nothing matches your current filters. Try widening the date range or clearing filters."
            />
          }
        />

        {/* Pagination */}
        {!loading && incidents.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-surface-border px-4 py-3 sm:flex-row">
            <p className="text-xs text-slate-500">
              Page {pagination.page || page} of {totalPages}
              {typeof pagination.total === 'number'
                ? ` · ${pagination.total} total`
                : ''}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={ChevronLeft}
                disabled={!canPrev}
                onClick={() => canPrev && setPage((p) => p - 1)}
              >
                Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                iconRight={ChevronRight}
                disabled={!canNext}
                onClick={() => canNext && setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Incident detail modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Incident details"
        size="lg"
        footer={
          <Button variant="ghost" onClick={() => setSelected(null)}>
            Close
          </Button>
        }
      >
        {selected && (
          <dl className="divide-y divide-surface-border">
            <DetailRow label="Channel">
              {selected.channel?.name || '—'}
            </DetailRow>
            <DetailRow label="Type">
              <StatusBadge status={selected.type} size="sm" />
            </DetailRow>
            <DetailRow label="Status">
              <ResolvedBadge resolved={Boolean(selected.isResolved)} />
            </DetailRow>
            <DetailRow label="Started">
              {formatDate(selected.startedAt)}
            </DetailRow>
            <DetailRow label="Ended">
              {selected.endedAt ? formatDate(selected.endedAt) : '—'}
            </DetailRow>
            <DetailRow label="Duration">
              {formatIncidentDuration(selected.startedAt, selected.endedAt)}
            </DetailRow>
            <DetailRow label="Error message">
              <span className="whitespace-pre-wrap break-words text-slate-300">
                {selected.message?.trim() ? selected.message : '—'}
              </span>
            </DetailRow>
            {selected.httpStatus != null && (
              <DetailRow label="HTTP status">{selected.httpStatus}</DetailRow>
            )}
          </dl>
        )}
      </Modal>
    </div>
  );
}
