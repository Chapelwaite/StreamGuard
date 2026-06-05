import { useCallback, useEffect, useState } from 'react';
import { FolderTree, Plus, Pencil, Trash2, Tv } from 'lucide-react';

import groupsApi from '../api/groupsApi.js';
import { getApiErrorMessage } from '../api/axios.js';
import { useToast } from '../components/ui/Toast.jsx';

import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Textarea from '../components/ui/Textarea.jsx';
import Modal from '../components/ui/Modal.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

const EMPTY_FORM = { name: '', description: '' };

export default function Groups() {
  const { toast } = useToast();

  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create / edit modal state.
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null); // group being edited, or null for create
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Delete confirm state.
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchGroups = useCallback(async () => {
    setLoading(true);
    try {
      const data = await groupsApi.list();
      setGroups(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load groups'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEdit = (group) => {
    setEditing(group);
    setForm({ name: group.name || '', description: group.description || '' });
    setFormErrors({});
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
  };

  const handleField = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const errors = {};
    const name = form.name.trim();
    if (name.length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
    };

    setSaving(true);
    try {
      if (editing) {
        await groupsApi.update(editing.id, payload);
        toast.success('Group updated');
      } else {
        await groupsApi.create(payload);
        toast.success('Group created');
      }
      setFormOpen(false);
      await fetchGroups();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save group'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await groupsApi.remove(deleteTarget.id);
      toast.success('Group deleted');
      setDeleteTarget(null);
      await fetchGroups();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete group'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Groups</h1>
          <p className="mt-1 text-sm text-slate-400">
            Organize your channels into logical groups for cleaner monitoring.
          </p>
        </div>
        <Button icon={Plus} onClick={openCreate}>
          New group
        </Button>
      </div>

      {/* Body */}
      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" label="Loading groups…" />
        </div>
      ) : groups.length === 0 ? (
        <div className="card p-6">
          <EmptyState
            icon={FolderTree}
            title="No groups yet"
            description="Create your first group to start organizing channels."
            action={
              <Button icon={Plus} onClick={openCreate}>
                New group
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <div
              key={group.id}
              className="card flex flex-col p-5 transition-colors hover:border-brand-500/40"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-brand-500/10 text-brand-400">
                    <FolderTree className="h-5 w-5" />
                  </span>
                  <h3 className="truncate text-base font-semibold text-slate-100">
                    {group.name}
                  </h3>
                </div>
                <span className="inline-flex flex-none items-center gap-1 rounded-full bg-surface-light px-2.5 py-1 text-xs font-medium text-slate-300">
                  <Tv className="h-3.5 w-3.5 text-slate-400" />
                  {group.channelCount ?? 0}
                </span>
              </div>

              <p className="mt-3 line-clamp-3 min-h-[2.5rem] flex-1 text-sm text-slate-400">
                {group.description?.trim()
                  ? group.description
                  : 'No description provided.'}
              </p>

              <div className="mt-4 flex items-center gap-2 border-t border-surface-border pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  icon={Pencil}
                  onClick={() => openEdit(group)}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  icon={Trash2}
                  onClick={() => setDeleteTarget(group)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / edit modal */}
      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editing ? 'Edit group' : 'New group'}
        footer={
          <>
            <Button variant="ghost" onClick={closeForm} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} loading={saving}>
              {editing ? 'Save changes' : 'Create group'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Name"
            name="name"
            value={form.name}
            onChange={handleField}
            placeholder="e.g. Sports Channels"
            error={formErrors.name}
            required
            autoFocus
          />
          <Textarea
            label="Description"
            name="description"
            value={form.description}
            onChange={handleField}
            placeholder="What kind of channels live in this group?"
            rows={3}
            hint="Optional."
          />
          {/* Hidden submit lets Enter submit the form */}
          <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
        </form>
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete group"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}"? Channels in this group will be ungrouped. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onClose={() => !deleting && setDeleteTarget(null)}
        loading={deleting}
        variant="danger"
      />
    </div>
  );
}
