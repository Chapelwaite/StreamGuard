import { SatelliteDish, LayoutDashboard, Home } from 'lucide-react';

import Button from '../components/ui/Button.jsx';

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy px-4 py-12 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(50% 50% at 50% 0%, rgba(34,211,238,0.12) 0%, rgba(34,211,238,0) 65%)',
        }}
      />

      <div className="relative flex max-w-md flex-col items-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/25">
          <SatelliteDish className="h-10 w-10" />
        </span>

        <p className="mt-8 text-sm font-semibold uppercase tracking-widest text-brand-400">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          Page not found
        </h1>
        <p className="mt-3 text-slate-400">
          The signal dropped — we couldn&apos;t find the page you were looking for. It may have been
          moved or no longer exists.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <Button to="/dashboard" icon={LayoutDashboard} className="w-full sm:w-auto">
            Back to dashboard
          </Button>
          <Button to="/" variant="outline" icon={Home} className="w-full sm:w-auto">
            Go home
          </Button>
        </div>
      </div>
    </div>
  );
}
