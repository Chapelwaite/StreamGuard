import { useCallback, useEffect, useState } from 'react';
import {
  User,
  Lock,
  SlidersHorizontal,
  Bell,
  Save,
} from 'lucide-react';

import userApi from '../api/userApi.js';
import { getApiErrorMessage } from '../api/axios.js';
import { useToast } from '../components/ui/Toast.jsx';
import useAuth from '../hooks/useAuth.js';

import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx';

function SectionCard({ icon: Icon, title, description, children, footer }) {
  return (
    <section className="card p-5 sm:p-6">
      <header className="flex items-start gap-3">
        <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-brand-500/10 text-brand-400">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-100">{title}</h2>
          {description && (
            <p className="mt-0.5 text-sm text-slate-400">{description}</p>
          )}
        </div>
      </header>
      <div className="mt-5 space-y-4">{children}</div>
      {footer && (
        <div className="mt-6 flex justify-end border-t border-surface-border pt-5">
          {footer}
        </div>
      )}
    </section>
  );
}

export default function Settings() {
  const { toast } = useToast();
  const { user, setUser } = useAuth();

  const [loading, setLoading] = useState(true);

  // Profile.
  const [profile, setProfile] = useState({ fullName: '', email: '' });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  // Password.
  const [password, setPassword] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  // Monitoring settings.
  const [monitoring, setMonitoring] = useState({
    defaultCheckIntervalSeconds: '',
    timeoutSeconds: '',
    degradedThresholdMs: '',
  });
  const [monitoringErrors, setMonitoringErrors] = useState({});
  const [savingMonitoring, setSavingMonitoring] = useState(false);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const settings = await userApi.getSettings();
      setMonitoring({
        defaultCheckIntervalSeconds:
          settings?.defaultCheckIntervalSeconds ?? '',
        timeoutSeconds: settings?.timeoutSeconds ?? '',
        degradedThresholdMs: settings?.degradedThresholdMs ?? '',
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load settings'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Sync profile fields once the user is available.
  useEffect(() => {
    if (user) {
      setProfile({
        fullName: user.fullName || '',
        email: user.email || '',
      });
    }
  }, [user]);

  /* ---------------------------- Profile ---------------------------- */
  const handleProfileField = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
    setProfileErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const submitProfile = async (e) => {
    e.preventDefault();
    const errors = {};
    if (profile.fullName.trim().length < 2) {
      errors.fullName = 'Name must be at least 2 characters';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) {
      errors.email = 'Enter a valid email address';
    }
    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingProfile(true);
    try {
      const updated = await userApi.updateProfile({
        fullName: profile.fullName.trim(),
        email: profile.email.trim(),
      });
      setUser(updated);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSavingProfile(false);
    }
  };

  /* --------------------------- Password ---------------------------- */
  const handlePasswordField = (e) => {
    const { name, value } = e.target;
    setPassword((prev) => ({ ...prev, [name]: value }));
    setPasswordErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!password.currentPassword) {
      errors.currentPassword = 'Enter your current password';
    }
    if (password.newPassword.length < 8) {
      errors.newPassword = 'Must be at least 8 characters';
    }
    if (password.confirmPassword !== password.newPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    setPasswordErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingPassword(true);
    try {
      await userApi.updatePassword({
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });
      toast.success('Password changed');
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to change password'));
    } finally {
      setSavingPassword(false);
    }
  };

  /* -------------------------- Monitoring --------------------------- */
  const handleMonitoringField = (e) => {
    const { name, value } = e.target;
    setMonitoring((prev) => ({ ...prev, [name]: value }));
    setMonitoringErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const submitMonitoring = async (e) => {
    e.preventDefault();
    const errors = {};
    const interval = Number(monitoring.defaultCheckIntervalSeconds);
    const timeout = Number(monitoring.timeoutSeconds);
    const degraded = Number(monitoring.degradedThresholdMs);

    if (!Number.isFinite(interval) || interval <= 0) {
      errors.defaultCheckIntervalSeconds = 'Enter a positive number';
    }
    if (!Number.isFinite(timeout) || timeout < 3) {
      errors.timeoutSeconds = 'Must be at least 3 seconds';
    }
    if (!Number.isFinite(degraded) || degraded <= 0) {
      errors.degradedThresholdMs = 'Enter a positive number';
    }
    setMonitoringErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingMonitoring(true);
    try {
      await userApi.updateSettings({
        defaultCheckIntervalSeconds: interval,
        timeoutSeconds: timeout,
        degradedThresholdMs: degraded,
      });
      toast.success('Monitoring settings saved');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save settings'));
    } finally {
      setSavingMonitoring(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" label="Loading settings…" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your account, security, and monitoring defaults.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile */}
        <SectionCard
          icon={User}
          title="Profile"
          description="Your personal account details."
          footer={
            <Button
              icon={Save}
              onClick={submitProfile}
              loading={savingProfile}
            >
              Save profile
            </Button>
          }
        >
          <form onSubmit={submitProfile} className="space-y-4">
            <Input
              label="Full name"
              name="fullName"
              value={profile.fullName}
              onChange={handleProfileField}
              placeholder="Jane Doe"
              error={profileErrors.fullName}
              required
            />
            <Input
              label="Email"
              name="email"
              type="email"
              value={profile.email}
              onChange={handleProfileField}
              placeholder="jane@example.com"
              error={profileErrors.email}
              required
            />
            <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
          </form>
        </SectionCard>

        {/* Change password */}
        <SectionCard
          icon={Lock}
          title="Change password"
          description="Use at least 8 characters."
          footer={
            <Button
              icon={Save}
              onClick={submitPassword}
              loading={savingPassword}
            >
              Update password
            </Button>
          }
        >
          <form onSubmit={submitPassword} className="space-y-4">
            <Input
              label="Current password"
              name="currentPassword"
              type="password"
              value={password.currentPassword}
              onChange={handlePasswordField}
              placeholder="••••••••"
              error={passwordErrors.currentPassword}
              autoComplete="current-password"
            />
            <Input
              label="New password"
              name="newPassword"
              type="password"
              value={password.newPassword}
              onChange={handlePasswordField}
              placeholder="••••••••"
              error={passwordErrors.newPassword}
              hint="Minimum 8 characters."
              autoComplete="new-password"
            />
            <Input
              label="Confirm new password"
              name="confirmPassword"
              type="password"
              value={password.confirmPassword}
              onChange={handlePasswordField}
              placeholder="••••••••"
              error={passwordErrors.confirmPassword}
              autoComplete="new-password"
            />
            <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
          </form>
        </SectionCard>

        {/* Monitoring settings */}
        <SectionCard
          icon={SlidersHorizontal}
          title="Monitoring defaults"
          description="Applied to new channels and checks."
          footer={
            <Button
              icon={Save}
              onClick={submitMonitoring}
              loading={savingMonitoring}
            >
              Save settings
            </Button>
          }
        >
          <form onSubmit={submitMonitoring} className="space-y-4">
            <Input
              label="Default check interval (seconds)"
              name="defaultCheckIntervalSeconds"
              type="number"
              min={1}
              value={monitoring.defaultCheckIntervalSeconds}
              onChange={handleMonitoringField}
              placeholder="60"
              error={monitoringErrors.defaultCheckIntervalSeconds}
              hint="How often each channel is checked."
            />
            <Input
              label="Request timeout (seconds)"
              name="timeoutSeconds"
              type="number"
              min={3}
              value={monitoring.timeoutSeconds}
              onChange={handleMonitoringField}
              placeholder="10"
              error={monitoringErrors.timeoutSeconds}
              hint="Minimum 3 seconds."
            />
            <Input
              label="Degraded threshold (ms)"
              name="degradedThresholdMs"
              type="number"
              min={1}
              value={monitoring.degradedThresholdMs}
              onChange={handleMonitoringField}
              placeholder="2000"
              error={monitoringErrors.degradedThresholdMs}
              hint="Slower responses are flagged as degraded."
            />
            <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
          </form>
        </SectionCard>

        {/* Alert settings — coming soon (disabled placeholder) */}
        <SectionCard
          icon={Bell}
          title={
            <span className="flex items-center gap-2">
              Alerts
              <span className="rounded-full bg-surface-light px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Coming soon
              </span>
            </span>
          }
          description="Get notified the moment a stream goes down."
        >
          <fieldset disabled className="space-y-4 opacity-60">
            <Input
              label="Telegram bot token"
              name="telegramBotToken"
              type="text"
              value=""
              onChange={() => {}}
              placeholder="123456:ABC-DEF…"
              readOnly
            />
            <Input
              label="Telegram chat ID"
              name="telegramChatId"
              type="text"
              value=""
              onChange={() => {}}
              placeholder="-1001234567890"
              readOnly
            />
            <label className="flex items-center justify-between rounded-xl border border-surface-border bg-surface-light/40 px-4 py-3">
              <span className="text-sm text-slate-300">Email alerts</span>
              <span className="relative inline-flex h-5 w-9 cursor-not-allowed items-center rounded-full bg-surface-light">
                <span className="ml-1 inline-block h-3.5 w-3.5 rounded-full bg-slate-500" />
              </span>
            </label>
          </fieldset>
          <p className="text-xs text-slate-500">
            Alerting integrations are in active development and will be enabled
            in a future release.
          </p>
        </SectionCard>
      </div>
    </div>
  );
}
