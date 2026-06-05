import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from 'react';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const AUTO_DISMISS_MS = 3500;

const TYPE_STYLES = {
  success: {
    icon: CheckCircle2,
    ring: 'border-emerald-500/40',
    accent: 'text-emerald-400',
    bar: 'bg-emerald-500',
  },
  error: {
    icon: XCircle,
    ring: 'border-red-500/40',
    accent: 'text-red-400',
    bar: 'bg-red-500',
  },
  info: {
    icon: Info,
    ring: 'border-brand-500/40',
    accent: 'text-brand-400',
    bar: 'bg-brand-500',
  },
};

function ToastItem({ toast, onDismiss }) {
  const style = TYPE_STYLES[toast.type] || TYPE_STYLES.info;
  const Icon = style.icon;

  return (
    <div
      role="status"
      className={[
        'card pointer-events-auto relative flex w-80 max-w-[calc(100vw-2rem)] items-start gap-3 overflow-hidden border px-4 py-3 shadow-lg',
        style.ring,
      ].join(' ')}
    >
      <span className={['absolute inset-y-0 left-0 w-1', style.bar].join(' ')} />
      <Icon size={18} className={['mt-0.5 shrink-0', style.accent].join(' ')} />
      <p className="flex-1 break-words pt-px text-sm text-slate-200">
        {toast.message}
      </p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="btn-focus -mr-1 -mt-0.5 rounded-md p-1 text-slate-500 transition-colors hover:bg-surface-light hover:text-slate-200"
        aria-label="Dismiss notification"
      >
        <X size={15} />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const push = useCallback(
    (type, message) => {
      if (message == null || message === '') return;
      const id =
        Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      setToasts((prev) => [...prev, { id, type, message }]);
      const timer = setTimeout(() => dismiss(id), AUTO_DISMISS_MS);
      timersRef.current.set(id, timer);
    },
    [dismiss]
  );

  const toast = useMemo(
    () => ({
      success: (msg) => push('success', msg),
      error: (msg) => push('error', msg),
      info: (msg) => push('info', msg),
    }),
    [push]
  );

  // Clear all timers on unmount
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[60] flex flex-col gap-3">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}

export default ToastProvider;
