import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Radio,
  Activity,
  AlertTriangle,
  Gauge,
  History,
  Timer,
  FolderTree,
  FileBarChart,
  BellRing,
  Plug,
  Repeat,
  Search,
  LayoutDashboard,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

import Button from '../components/ui/Button.jsx';

const FEATURES = [
  {
    icon: Radio,
    title: 'HLS / M3U8 monitoring',
    text: 'Probe IPTV playlists and HLS manifests on a schedule to confirm streams are live.',
  },
  {
    icon: Activity,
    title: 'Online / offline status',
    text: 'Know the exact state of every channel at a glance with real-time status badges.',
  },
  {
    icon: AlertTriangle,
    title: 'Degraded stream detection',
    text: 'Catch buffering, partial playlists and stalls before they become full outages.',
  },
  {
    icon: Gauge,
    title: 'Uptime percentage',
    text: 'Track rolling uptime per channel and group so you can prove your reliability.',
  },
  {
    icon: History,
    title: 'Downtime history',
    text: 'Every incident is logged with start, end and duration for full visibility.',
  },
  {
    icon: Timer,
    title: 'Response time tracking',
    text: 'Measure how fast each endpoint responds and spot slow trends over time.',
  },
  {
    icon: FolderTree,
    title: 'Channel groups',
    text: 'Organise hundreds of streams into groups for clean, scalable monitoring.',
  },
  {
    icon: FileBarChart,
    title: 'CSV reports',
    text: 'Export uptime and incident data to CSV for stakeholders and audits.',
  },
  {
    icon: BellRing,
    title: 'Alert-ready architecture',
    text: 'Built so incidents can drive notifications and downstream automation.',
  },
];

const STEPS = [
  {
    icon: Plug,
    title: 'Add a stream URL',
    text: 'Paste an HLS or M3U8 endpoint and assign it to a group.',
  },
  {
    icon: Repeat,
    title: 'Background checks run',
    text: 'StreamGuard probes each stream automatically on your chosen interval.',
  },
  {
    icon: Search,
    title: 'Failures are logged',
    text: 'Outages and degradations are detected and recorded as incidents.',
  },
  {
    icon: LayoutDashboard,
    title: 'See it in real time',
    text: 'A clean dashboard surfaces status, uptime and history instantly.',
  },
];

function PreviewStat({ label, value, accent, helpText }) {
  const accents = {
    brand: 'bg-brand-500/10 text-brand-400',
    green: 'bg-emerald-500/10 text-emerald-400',
    red: 'bg-red-500/10 text-red-400',
    amber: 'bg-amber-500/10 text-amber-400',
  };
  return (
    <div className="rounded-xl border border-surface-border bg-surface-light/60 p-4">
      <div className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${accents[accent]}`}>
        <Activity className="h-4 w-4" />
      </div>
      <div className="mt-3 text-2xl font-semibold text-slate-50">{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
      {helpText ? <div className="mt-1 text-[11px] text-slate-500">{helpText}</div> : null}
    </div>
  );
}

function PreviewBadge({ status }) {
  const map = {
    ONLINE: { dot: 'bg-emerald-500', text: 'text-emerald-400', ring: 'border-emerald-500/30 bg-emerald-500/10' },
    DEGRADED: { dot: 'bg-amber-500', text: 'text-amber-400', ring: 'border-amber-500/30 bg-amber-500/10' },
    OFFLINE: { dot: 'bg-red-500', text: 'text-red-400', ring: 'border-red-500/30 bg-red-500/10' },
  };
  const s = map[status] || map.ONLINE;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${s.ring} ${s.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-navy text-slate-200">
      {/* Top nav */}
      <header className="sticky top-0 z-30 border-b border-surface-border/70 bg-navy/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400 ring-1 ring-brand-500/30">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-slate-50">StreamGuard</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/login"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:text-white"
            >
              Login
            </Link>
            <Button to="/register" size="sm" iconRight={ArrowRight}>
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* background glow + grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage:
              'radial-gradient(60% 50% at 50% 0%, rgba(34,211,238,0.14) 0%, rgba(34,211,238,0) 60%), radial-gradient(40% 40% at 80% 10%, rgba(59,130,246,0.12) 0%, rgba(59,130,246,0) 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.18]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage: 'radial-gradient(70% 60% at 50% 0%, black, transparent)',
            WebkitMaskImage: 'radial-gradient(70% 60% at 50% 0%, black, transparent)',
          }}
        />

        <div className="mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 sm:pt-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-surface-border bg-surface-light/60 px-3 py-1 text-xs font-medium text-brand-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Real-time monitoring for IPTV and live HLS streams
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl">
              Monitor your streams before your users complain.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base text-slate-300 sm:text-lg">
              StreamGuard checks IPTV and HLS streams in the background, tracks uptime, detects failures,
              stores logs, and gives you a clean real-time dashboard.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button to="/register" size="lg" iconRight={ArrowRight} className="w-full sm:w-auto">
                Get Started
              </Button>
              <Button to="/login" size="lg" variant="outline" className="w-full sm:w-auto">
                Login
              </Button>
            </div>
          </div>

          {/* Dashboard preview mock */}
          <div className="mx-auto mt-16 max-w-5xl">
            <div className="rounded-2xl border border-surface-border bg-surface/80 p-2 shadow-2xl shadow-black/40 ring-1 ring-white/5">
              <div className="rounded-xl border border-surface-border bg-navy/60 p-4 sm:p-6">
                {/* faux window chrome */}
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Dashboard
                  </div>
                </div>

                {/* faux stat cards */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <PreviewStat label="Channels" value="128" accent="brand" helpText="across 9 groups" />
                  <PreviewStat label="Online" value="119" accent="green" helpText="93% healthy" />
                  <PreviewStat label="Degraded" value="6" accent="amber" helpText="watching" />
                  <PreviewStat label="Offline" value="3" accent="red" helpText="2 open incidents" />
                </div>

                {/* faux chart */}
                <div className="mt-4 rounded-xl border border-surface-border bg-surface-light/40 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-200">Uptime — last 24h</div>
                      <div className="text-xs text-slate-500">Aggregate across all channels</div>
                    </div>
                    <span className="text-sm font-semibold text-emerald-400">99.2%</span>
                  </div>
                  <div className="mt-4 flex h-28 items-end gap-1.5">
                    {[62, 70, 58, 80, 74, 88, 66, 92, 78, 84, 71, 95, 86, 90, 76, 98, 82, 94, 88, 96, 72, 90, 84, 99].map(
                      (h, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-t bg-gradient-to-t from-brand-500/30 to-brand-400/80"
                          style={{ height: `${h}%` }}
                        />
                      )
                    )}
                  </div>
                </div>

                {/* faux status rows */}
                <div className="mt-4 space-y-2">
                  {[
                    { name: 'Sports HD — Channel 1', status: 'ONLINE', ms: '142 ms' },
                    { name: 'News Live — Channel 2', status: 'DEGRADED', ms: '910 ms' },
                    { name: 'Movies 24/7 — Channel 3', status: 'OFFLINE', ms: '—' },
                  ].map((row) => (
                    <div
                      key={row.name}
                      className="flex items-center justify-between rounded-lg border border-surface-border bg-surface-light/40 px-3 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <Radio className="h-4 w-4 text-slate-500" />
                        <span className="text-sm text-slate-200">{row.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="hidden text-xs text-slate-500 sm:inline">{row.ms}</span>
                        <PreviewBadge status={row.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Everything you need to keep streams alive
          </h2>
          <p className="mt-4 text-slate-400">
            Purpose-built monitoring for the way live IPTV and HLS actually break.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="card group p-6 transition hover:border-brand-500/40 hover:bg-surface-light/40"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/20 transition group-hover:bg-brand-500/15">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-100">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-surface-border bg-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
              How monitoring works
            </h2>
            <p className="mt-4 text-slate-400">From a stream URL to a clean dashboard in four steps.</p>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="relative">
                <div className="card h-full p-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/20">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-sm font-semibold text-slate-500">
                      Step {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-100">{title}</h3>
                  <p className="mt-1.5 text-sm text-slate-400">{text}</p>
                </div>
                {i < STEPS.length - 1 ? (
                  <ArrowRight className="absolute -right-4 top-1/2 hidden h-6 w-6 -translate-y-1/2 text-surface-border lg:block" />
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-brand-500/30 bg-gradient-to-br from-surface to-navy p-10 text-center shadow-2xl shadow-black/40 sm:p-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              backgroundImage:
                'radial-gradient(50% 80% at 50% 0%, rgba(34,211,238,0.18) 0%, rgba(34,211,238,0) 70%)',
            }}
          />
          <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Start monitoring your streams today
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-slate-300">
            Spin up StreamGuard, add your first HLS endpoint, and watch uptime in real time.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button to="/register" size="lg" iconRight={ArrowRight} className="w-full sm:w-auto">
              Get Started
            </Button>
            <Button to="/login" size="lg" variant="outline" className="w-full sm:w-auto">
              Login
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Real-time status
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Incident logging
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> CSV reports
            </span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/15 text-brand-400 ring-1 ring-brand-500/30">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="font-semibold text-slate-200">StreamGuard</span>
          </Link>
          <p className="text-sm text-slate-500">
            Real-time monitoring for IPTV and live HLS streams.
          </p>
          <div className="flex items-center gap-4 text-sm text-slate-400">
            <Link to="/login" className="transition hover:text-white">
              Login
            </Link>
            <Link to="/register" className="transition hover:text-white">
              Get Started
            </Link>
          </div>
        </div>
        <div className="border-t border-surface-border py-4 text-center text-xs text-slate-600">
          &copy; {new Date().getFullYear()} StreamGuard. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
