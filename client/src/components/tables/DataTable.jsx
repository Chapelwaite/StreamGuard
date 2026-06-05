import LoadingSpinner from '../ui/LoadingSpinner.jsx';

const ALIGN = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

/**
 * DataTable — dark, responsive table.
 * props: {
 *   columns: [{ key, header, render?(row), className, headerClassName, align }],
 *   data, loading, emptyState (ReactNode), getRowKey(row), onRowClick?(row)
 * }
 */
export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  emptyState = null,
  getRowKey,
  onRowClick,
}) {
  const colCount = columns.length || 1;
  const clickable = typeof onRowClick === 'function';

  const keyFor = (row, index) => {
    if (typeof getRowKey === 'function') {
      const k = getRowKey(row);
      if (k !== undefined && k !== null) return k;
    }
    return row?.id ?? row?._id ?? index;
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-surface-border">
      <table className="min-w-full border-collapse text-sm">
        <thead>
          <tr className="bg-surface-light">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400 ${
                  ALIGN[col.align] || ALIGN.left
                } ${col.headerClassName || ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan={colCount} className="px-4 py-12">
                <LoadingSpinner label="Loading…" />
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={colCount} className="px-4 py-10">
                {emptyState}
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr
                key={keyFor(row, index)}
                onClick={clickable ? () => onRowClick(row) : undefined}
                className={`border-t border-surface-border transition-colors ${
                  clickable ? 'cursor-pointer hover:bg-surface-light/50' : 'hover:bg-surface-light/30'
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 align-middle text-slate-200 ${
                      ALIGN[col.align] || ALIGN.left
                    } ${col.className || ''}`}
                  >
                    {typeof col.render === 'function' ? col.render(row) : row?.[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
