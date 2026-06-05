import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, X, ArrowLeft, Tv } from 'lucide-react';

import channelsApi from '../api/channelsApi.js';
import groupsApi from '../api/groupsApi.js';
import { getApiErrorMessage } from '../api/axios.js';

import { useToast } from '../components/ui/Toast.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Textarea from '../components/ui/Textarea.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';

const EMPTY_FORM = {
  name: '',
  streamUrl: '',
  groupId: '',
  logoUrl: '',
  checkIntervalSeconds: 60,
  isActive: true,
  notes: '',
};

function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function ChannelEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const isEditing = Boolean(id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [groups, setGroups] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);

  const loadGroups = useCallback(async () => {
    try {
      const list = await groupsApi.list();
      setGroups(Array.isArray(list) ? list : []);
    } catch {
      setGroups([]);
    }
  }, []);

  const loadChannel = useCallback(async () => {
    if (!isEditing) return;
    setLoading(true);
    try {
      const { channel } = await channelsApi.get(id);
      setForm({
        name: channel.name ?? '',
        streamUrl: channel.streamUrl ?? '',
        groupId: channel.groupId != null ? String(channel.groupId) : '',
        logoUrl: channel.logoUrl ?? '',
        checkIntervalSeconds: channel.checkIntervalSeconds ?? 60,
        isActive: channel.isActive ?? true,
        notes: channel.notes ?? '',
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
      navigate('/channels', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [id, isEditing, navigate, toast]);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  useEffect(() => {
    loadChannel();
  }, [loadChannel]);

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  };

  const validate = () => {
    const next = {};
    const name = form.name.trim();
    const streamUrl = form.streamUrl.trim();
    const interval = Number(form.checkIntervalSeconds);

    if (name.length < 2) {
      next.name = 'Name must be at least 2 characters.';
    }
    if (!streamUrl) {
      next.streamUrl = 'Stream URL is required.';
    } else if (!isValidUrl(streamUrl)) {
      next.streamUrl = 'Enter a valid http(s) URL.';
    }
    if (form.logoUrl.trim() && !isValidUrl(form.logoUrl.trim())) {
      next.logoUrl = 'Enter a valid http(s) URL.';
    }
    if (!Number.isFinite(interval) || interval < 30) {
      next.checkIntervalSeconds = 'Interval must be at least 30 seconds.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      streamUrl: form.streamUrl.trim(),
      groupId: form.groupId ? Number(form.groupId) : null,
      logoUrl: form.logoUrl.trim() || null,
      checkIntervalSeconds: Number(form.checkIntervalSeconds),
      isActive: Boolean(form.isActive),
      notes: form.notes.trim() || null,
    };

    setSubmitting(true);
    try {
      if (isEditing) {
        await channelsApi.update(id, payload);
        toast.success('Channel updated');
        navigate(`/channels/${id}`);
      } else {
        const channel = await channelsApi.create(payload);
        toast.success('Channel created');
        navigate(channel?.id ? `/channels/${channel.id}` : '/channels');
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const groupOptions = [
    { value: '', label: 'No group' },
    ...groups.map((g) => ({ value: String(g.id), label: g.name })),
  ];

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading channel…" />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          icon={ArrowLeft}
          onClick={() => navigate(-1)}
        >
          Back
        </Button>
        <h1 className="text-2xl font-semibold text-slate-100">
          {isEditing ? 'Edit channel' : 'Add channel'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5 p-6" noValidate>
        <Input
          label="Name"
          name="name"
          value={form.name}
          onChange={(e) => setField('name', e.target.value)}
          placeholder="e.g. Sports HD"
          error={errors.name}
          required
          icon={Tv}
        />

        <Input
          label="Stream URL"
          name="streamUrl"
          type="url"
          value={form.streamUrl}
          onChange={(e) => setField('streamUrl', e.target.value)}
          placeholder="https://example.com/stream/playlist.m3u8"
          error={errors.streamUrl}
          hint="HLS (.m3u8) playlist or stream endpoint."
          required
        />

        <Select
          label="Group"
          name="groupId"
          value={form.groupId}
          onChange={(e) => setField('groupId', e.target.value)}
          options={groupOptions}
        />

        <Input
          label="Logo URL"
          name="logoUrl"
          type="url"
          value={form.logoUrl}
          onChange={(e) => setField('logoUrl', e.target.value)}
          placeholder="https://example.com/logo.png"
          error={errors.logoUrl}
          hint="Optional. Shown as a thumbnail in the channel list."
        />

        <Input
          label="Check interval (seconds)"
          name="checkIntervalSeconds"
          type="number"
          min={30}
          step={1}
          value={form.checkIntervalSeconds}
          onChange={(e) => setField('checkIntervalSeconds', e.target.value)}
          error={errors.checkIntervalSeconds}
          hint="How often to probe the stream. Minimum 30 seconds."
        />

        {/* Active toggle */}
        <div className="flex items-start justify-between gap-4 rounded-lg border border-surface-border bg-surface-light/40 p-4">
          <div>
            <p className="text-sm font-medium text-slate-100">Active monitoring</p>
            <p className="mt-0.5 text-xs text-slate-400">
              When off, this channel is paused and won’t be checked.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.isActive}
            aria-label="Active monitoring"
            onClick={() => setField('isActive', !form.isActive)}
            className={[
              'btn-focus relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition',
              form.isActive ? 'bg-brand-500' : 'bg-surface-border',
            ].join(' ')}
          >
            <span
              className={[
                'inline-block h-4 w-4 transform rounded-full bg-white transition',
                form.isActive ? 'translate-x-6' : 'translate-x-1',
              ].join(' ')}
            />
          </button>
        </div>

        <Textarea
          label="Notes"
          name="notes"
          rows={3}
          value={form.notes}
          onChange={(e) => setField('notes', e.target.value)}
          placeholder="Optional internal notes about this stream…"
        />

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-surface-border pt-5">
          <Button
            type="button"
            variant="ghost"
            icon={X}
            onClick={() => navigate(-1)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="submit" icon={Save} loading={submitting}>
            {isEditing ? 'Save changes' : 'Create channel'}
          </Button>
        </div>
      </form>
    </div>
  );
}
