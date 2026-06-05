import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-brand-500 text-navy hover:bg-brand-400 active:bg-brand-600 border border-transparent shadow-sm disabled:hover:bg-brand-500',
  secondary:
    'bg-surface-light text-slate-100 hover:bg-surface-border active:bg-surface-border border border-surface-border',
  danger:
    'bg-red-500 text-white hover:bg-red-400 active:bg-red-600 border border-transparent shadow-sm disabled:hover:bg-red-500',
  ghost:
    'bg-transparent text-slate-300 hover:bg-surface-light hover:text-slate-100 border border-transparent',
  outline:
    'bg-transparent text-slate-100 hover:bg-surface-light border border-surface-border',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-12 px-6 text-base gap-2 rounded-xl',
};

const ICON_SIZES = {
  sm: 14,
  md: 16,
  lg: 18,
};

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  iconRight: IconRight,
  to,
  href,
  onClick,
  className = '',
  ...rest
}) {
  const isDisabled = disabled || loading;
  const iconSize = ICON_SIZES[size] || ICON_SIZES.md;

  const classes = [
    'btn-focus inline-flex items-center justify-center font-medium transition-colors select-none',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    VARIANTS[variant] || VARIANTS.primary,
    SIZES[size] || SIZES.md,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {loading ? (
        <Loader2 size={iconSize} className="animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon size={iconSize} aria-hidden="true" />
      )}
      {children != null && <span>{children}</span>}
      {!loading && IconRight && <IconRight size={iconSize} aria-hidden="true" />}
    </>
  );

  // Render as router Link
  if (to && !isDisabled) {
    return (
      <Link to={to} className={classes} onClick={onClick} {...rest}>
        {content}
      </Link>
    );
  }

  // Render as anchor
  if (href && !isDisabled) {
    return (
      <a href={href} className={classes} onClick={onClick} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={onClick}
      {...rest}
    >
      {content}
    </button>
  );
}
