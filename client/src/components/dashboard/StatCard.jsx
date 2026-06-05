
const ACCENTS = {
  brand: {
    chip: 'bg-brand-500/10 text-brand-400',
    ring: 'ring-brand-500/20',
  },
  green: {
    chip: 'bg-emerald-500/10 text-emerald-400',
    ring: 'ring-emerald-500/20',
  },
  red: {
    chip: 'bg-red-500/10 text-red-400',
    ring: 'ring-red-500/20',
  },
  amber: {
    chip: 'bg-amber-500/10 text-amber-400',
    ring: 'ring-amber-500/20',
  },
  slate: {
    chip: 'bg-slate-500/10 text-slate-400',
    ring: 'ring-slate-500/20',
  },
};

/**
 * StatCard — compact KPI tile.
 * props: { icon (Lucide), label, value, helpText, accent, loading }
 */
export default function StatCard({
  icon: Icon,
  label,
  value,
  helpText,
  accent = 'brand',
  loading = false,
}) {
  const a = ACCENTS[accent] || ACCENTS.brand;

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-slate-400">{label}</p>

          {loading ? (
            <div className="mt-2 h-8 w-24 animate-pulse rounded-md bg-surface-light" />
          ) : (
            <p className="mt-1 text-3xl font-semibold leading-tight tracking-tight text-slate-100">
              {value ?? '—'}
            </p>
          )}

          {helpText ? (
            loading ? (
              <div className="mt-2 h-3 w-32 animate-pulse rounded bg-surface-light" />
            ) : (
              <p className="mt-1 truncate text-xs text-slate-500">{helpText}</p>
            )
          ) : null}
        </div>

        {Icon ? (
          <span
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${a.chip} ${a.ring}`}
          >
            <Icon className="h-5 w-5" />
          </span>
        ) : null}
      </div>
    </div>
  );
}
