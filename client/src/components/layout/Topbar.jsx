import { useLocation, useNavigate, matchPath } from 'react-router-dom';
import { Menu, LogOut, UserRound } from 'lucide-react';

import { useAuth } from '../../hooks/useAuth.js';
import Button from '../ui/Button.jsx';

const TITLE_MAP = [
  { pattern: '/dashboard', title: 'Dashboard' },
  { pattern: '/channels/new', title: 'New Channel' },
  { pattern: '/channels/:id/edit', title: 'Edit Channel' },
  { pattern: '/channels/:id', title: 'Channel Details' },
  { pattern: '/channels', title: 'Channels' },
  { pattern: '/groups', title: 'Groups' },
  { pattern: '/incidents', title: 'Incidents' },
  { pattern: '/reports', title: 'Reports' },
  { pattern: '/settings', title: 'Settings' },
];

function deriveTitle(pathname) {
  for (const entry of TITLE_MAP) {
    if (matchPath({ path: entry.pattern, end: true }, pathname)) {
      return entry.title;
    }
  }
  return 'StreamGuard';
}

function getDisplayName(user) {
  if (!user) return 'Account';
  return (
    user.fullName ||
    user.name ||
    [user.firstName, user.lastName].filter(Boolean).join(' ') ||
    user.email ||
    'Account'
  );
}

/**
 * Top app bar.
 * - Left: mobile menu toggle + page title derived from the current route.
 * - Right: signed-in user name + logout action.
 */
export default function Topbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const title = deriveTitle(location.pathname);
  const displayName = getDisplayName(user);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-surface-border bg-navy/80 px-4 backdrop-blur md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open menu"
          className="btn-focus flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-surface-light hover:text-slate-100 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="truncate text-lg font-semibold tracking-tight text-slate-100">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 sm:flex">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-light text-slate-300">
            <UserRound className="h-4 w-4" />
          </span>
          <span className="max-w-[12rem] truncate text-sm font-medium text-slate-200">
            {displayName}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={LogOut}
          onClick={handleLogout}
          aria-label="Log out"
        >
          <span className="hidden sm:inline">Log out</span>
        </Button>
      </div>
    </header>
  );
}
