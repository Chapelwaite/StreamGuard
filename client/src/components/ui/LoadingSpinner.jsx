import { Loader2 } from 'lucide-react';

const SIZES = {
  sm: 16,
  md: 24,
  lg: 36,
  xl: 48,
};

export default function LoadingSpinner({
  size = 'md',
  label,
  className = '',
  fullScreen = false,
}) {
  const px = SIZES[size] || SIZES.md;

  const spinner = (
    <div
      className={[
        'flex flex-col items-center justify-center gap-2',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      role="status"
      aria-live="polite"
    >
      <Loader2 size={px} className="animate-spin text-brand-400" />
      {label && <span className="text-sm text-slate-400">{label}</span>}
      <span className="sr-only">{label || 'Loading'}</span>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy">
        {spinner}
      </div>
    );
  }

  return spinner;
}
