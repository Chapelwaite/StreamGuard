
/**
 * ChartCard — card wrapper for a chart with a header row.
 * props: { title, subtitle, actions, children, className }
 */
export default function ChartCard({ title, subtitle, actions, children, className = '' }) {
  return (
    <div className={`card flex flex-col p-5 ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {title ? (
            <h3 className="truncate text-sm font-semibold text-slate-100">{title}</h3>
          ) : null}
          {subtitle ? (
            <p className="mt-0.5 truncate text-xs text-slate-500">{subtitle}</p>
          ) : null}
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>

      <div className="h-72 w-full">{children}</div>
    </div>
  );
}
