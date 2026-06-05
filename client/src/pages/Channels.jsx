import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Tv,
  Eye,
  Pencil,
  RefreshCw,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';

import channelsApi from '../api/channelsApi.js';
import groupsApi from '../api/groupsApi.js';
import { getApiErrorMessage } from '../api/axios.js';

import useDebounce from '../hooks/useDebounce.js';
import { formatRelative } from '../utils/formatDate.js';

import { useToast } from '../components/ui/Toast.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import DataTable from '../components/tables/DataTable.jsx';

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'ONLINE', label: 'Online' },
  { value: 'OFFLINE', label: 'Offline' },
  { value: 'DEGRADED', label: 'Degraded' },
  { value: 'UNKNOWN', label: 'Unknown' },
];

const PAGE_LIMIT = 10;

export default function Channels() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [channels, setChannels] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [status, setStatus] = useState('');
  const [groupId, setGroupId] = useState('');
  const [page, setPage] = useState(1);

  // Groups for filter
  const [groups, setGroups] = useState([]);

  // Per-row "check now" loading + delete dialog
  const [checkingId, setCheckingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadGroups = useCallback(async () => {
    try {
      const list = await groupsApi.list();
      setGroups(Array.isArray(list) ? list : []);
    } catch {
      // Non-fatal: filter just stays at "All groups".
      setGroups([]);
    }
  }, []);

  const loadChannels = useCallback(async () => {
    setLoading(true);
    try {
      const res = await channelsApi.list({
        search: debouncedSearch || undefined,
        status: status || undefined,
        groupId: groupId || undefined,
        page,
        limit: PAGE_LIMIT,
      });
      setChannels(Array.isArray(res?.data) ? res.data : []);
      const meta = res?.pagination || {};
      setPagination({
        page: meta.page ?? page,
        totalPages: meta.totalPages ?? 1,
        total: meta.total ?? (Array.isArray(res?.data) ? res.data.length : 0),
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
      setChannels([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, groupId, page, toast]);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  useEffect(() => {
    loadChannels();
  }, [loadChannels]);

  // Reset to page 1 whenever a filter changes.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, groupId]);

  const groupOptions = [
    { value: '', label: 'All groups' },
    ...groups.map((g) => ({ value: String(g.id), label: g.name })),
  ];

  const handleCheckNow = async (channel) => {
    setCheckingId(channel.id);
    try {
      const { check } = await channelsApi.checkNow(channel.id);
      toast.success(
        `Checked "${channel.name}" — ${check?.status || 'done'}`
      );
      await loadChannels();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setCheckingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await channelsApi.remove(deleteTarget.id);
      toast.success(`Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
      // If we just removed the last row on a page beyond the first, step back.
      if (channels.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        await loadChannels();
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.logoUrl ? (
            <img
              src={row.logoUrl}
              alt=""
              className="h-8 w-8 shrink-0 rounded-md object-cover ring-1 ring-surface-border"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-surface-light text-slate-500 ring-1 ring-surface-border">
              <Tv className="h-4 w-4" />
            </span>
          )}
          <span className="font-medium text-slate-100">{row.name}</span>
        </div>
      ),
    },
    {
      key: 'group',
      header: 'Group',
      render: (row) => (
        <span className="text-slate-400">{row.group?.name || '—'}</span>
      ),
    },
    {
      key: 'streamUrl',
      header: 'Stream URL',
      render: (row) => (
        <span
          className="block max-w-[220px] truncate font-mono text-xs text-slate-400"
          title={row.streamUrl}
        >
          {row.streamUrl}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      key: 'lastCheckedAt',
      header: 'Last checked',
      render: (row) => (
        <span className="whitespace-nowrap text-slate-400">
          {formatRelative(row.lastCheckedAt)}
        </span>
      ),
    },
    {
      key: 'lastResponseTimeMs',
      header: 'Response',
      align: 'right',
      render: (row) => (
        <span className="whitespace-nowrap tabular-nums text-slate-300">
          {row.lastResponseTimeMs != null ? `${row.lastResponseTimeMs} ms` : '—'}
        </span>
      ),
    },
    {
      key: 'uptimePercent',
      header: 'Uptime',
      align: 'right',
      render: (row) => (
        <span className="tabular-nums text-slate-300">
          {row.uptimePercent != null ? `${row.uptimePercent}%` : '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      headerClassName: 'text-right',
      render: (row) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <IconAction
            label="View"
            onClick={() => navigate(`/channels/${row.id}`)}
            icon={Eye}
          />
          <IconAction
            label="Edit"
            onClick={() => navigate(`/channels/${row.id}/edit`)}
            icon={Pencil}
          />
          <IconAction
            label="Check now"
            onClick={() => handleCheckNow(row)}
            icon={RefreshCw}
            spinning={checkingId === row.id}
            disabled={checkingId === row.id}
          />
          <IconAction
            label="Delete"
            onClick={() => setDeleteTarget(row)}
            icon={Trash2}
            danger
          />
        </div>
      ),
    },
  ];

  const totalPages = Math.max(1, pagination.totalPages || 1);
  const currentPage = pagination.page || page;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Channels</h1>
          <p className="mt-1 text-sm text-slate-400">
            {pagination.total} channel{pagination.total === 1 ? '' : 's'} monitored
          </p>
        </div>
        <Button to="/channels/new" icon={Plus}>
          Add channel
        </Button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            name="search"
            placeholder="Search channels…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={Search}
            className="mb-0"
          />
          <Select
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={STATUS_OPTIONS}
            className="mb-0"
          />
          <Select
            name="groupId"
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            options={groupOptions}
            className="mb-0"
          />
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={channels}
        loading={loading}
        getRowKey={(row) => row.id}
        onRowClick={(row) => navigate(`/channels/${row.id}`)}
        emptyState={
          <EmptyState
            icon={Tv}
            title="No channels yet"
            description="Add your first IPTV or HLS stream to start monitoring its health and uptime."
            action={
              <Button to="/channels/new" icon={Plus}>
                Add channel
              </Button>
            }
          />
        }
      />

      {/* Pagination */}
      {!loading && channels.length > 0 && totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-400">
            Page <span className="text-slate-200">{currentPage}</span> of{' '}
            <span className="text-slate-200">{totalPages}</span>
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={ChevronLeft}
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </Button>
            <Button
              variant="outline"
              size="sm"
              iconRight={ChevronRight}
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete channel"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}"? This removes its check history and incidents. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        loading={deleting}
        variant="danger"
        onConfirm={handleDelete}
        onClose={() => (!deleting ? setDeleteTarget(null) : null)}
      />
    </div>
  );
}

function IconAction({ icon: Icon, label, onClick, danger, spinning, disabled }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={[
        'btn-focus flex h-8 w-8 items-center justify-center rounded-lg border border-transparent transition',
        'hover:border-surface-border hover:bg-surface-light',
        disabled ? 'cursor-not-allowed opacity-60' : '',
        danger
          ? 'text-slate-400 hover:text-red-400'
          : 'text-slate-400 hover:text-brand-400',
      ].join(' ')}
    >
      <Icon className={['h-4 w-4', spinning ? 'animate-spin' : ''].join(' ')} />
    </button>
  );
}
