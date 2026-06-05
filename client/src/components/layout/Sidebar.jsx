import { NavLink } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  Tv,
  FolderTree,
  AlertTriangle,
  FileBarChart,
  Settings,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/channels', label: 'Channels', icon: Tv },
  { to: '/groups', label: 'Groups', icon: FolderTree },
  { to: '/incidents', label: 'Incidents', icon: AlertTriangle },
  { to: '/reports', label: 'Reports', icon: FileBarChart },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function NavItem({ to, label, icon: Icon, onNavigate }) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        [
          'btn-focus group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
          isActive
            ? 'bg-brand-500/10 text-brand-400'
            : 'text-slate-400 hover:bg-surface-light hover:text-slate-100',
        ].join(' ')
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={[
              'h-5 w-5 shrink-0 transition-colors',
              isActive ? 'text-brand-400' : 'text-slate-500 group-hover:text-slate-300',
            ].join(' ')}
          />
          <span>{label}</span>
        </>
      )}
    </NavLink>
  );
}

function SidebarContent({ onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-surface-border px-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div className="leading-tight">
          <span className="block text-base font-semibold tracking-tight text-slate-100">
            StreamGuard
          </span>
          <span className="block text-[11px] text-slate-500">Stream monitoring</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => (
          <NavItem key={item.to} {...item} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="border-t border-surface-border px-5 py-4">
        <p className="text-[11px] leading-relaxed text-slate-600">
          Real-time monitoring for IPTV and live HLS streams.
        </p>
      </div>
    </div>
  );
}

/**
 * App sidebar.
 * - Fixed rail on md+ screens.
 * - Slide-in drawer on mobile, controlled by { open, onClose }.
 */
export default function Sidebar({ open = false, onClose }) {
  return (
    <>
      {/* Desktop rail */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-surface-border bg-surface md:block">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <div
        className={[
          'fixed inset-0 z-40 md:hidden',
          open ? 'pointer-events-auto' : 'pointer-events-none',
        ].join(' ')}
        aria-hidden={!open}
      >
        {/* Backdrop */}
        <div
          onClick={onClose}
          className={[
            'absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-200',
            open ? 'opacity-100' : 'opacity-0',
          ].join(' ')}
        />

        {/* Panel */}
        <aside
          className={[
            'absolute inset-y-0 left-0 w-64 border-r border-surface-border bg-surface shadow-xl transition-transform duration-200 ease-out',
            open ? 'translate-x-0' : '-translate-x-full',
          ].join(' ')}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="btn-focus absolute right-3 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-surface-light hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
          <SidebarContent onNavigate={onClose} />
        </aside>
      </div>
    </>
  );
}
