import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';

const STATUS_COLORS = {
  ONLINE: '#22c55e',
  OFFLINE: '#ef4444',
  DEGRADED: '#f59e0b',
  UNKNOWN: '#64748b',
};

const colorFor = (name) => STATUS_COLORS[String(name || '').toUpperCase()] || '#64748b';

function DonutTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-lg border border-surface-border bg-surface-light px-3 py-2 shadow-lg">
      <p className="flex items-center gap-2 text-xs font-medium text-slate-200">
        <span
          className="inline-block h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.payload.fill || colorFor(item.name) }}
        />
        {item.name}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-slate-100">{item.value}</p>
    </div>
  );
}

function renderLegend({ payload }) {
  if (!payload) return null;
  return (
    <ul className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
      {payload.map((entry) => (
        <li key={entry.value} className="flex items-center gap-1.5 text-xs text-slate-400">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          {entry.value}
        </li>
      ))}
    </ul>
  );
}

/**
 * StatusDonutChart — donut of channel status distribution.
 * props: { data: [{ name, value }] }
 */
export default function StatusDonutChart({ data = [] }) {
  const safe = (data || []).filter((d) => d && Number(d.value) > 0);

  if (safe.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center text-sm text-slate-500">
        No data to display
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={safe}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius="58%"
          outerRadius="82%"
          paddingAngle={2}
          stroke="#0f172a"
          strokeWidth={2}
        >
          {safe.map((entry) => (
            <Cell key={entry.name} fill={colorFor(entry.name)} />
          ))}
        </Pie>
        <Tooltip content={<DonutTooltip />} />
        <Legend content={renderLegend} verticalAlign="bottom" />
      </PieChart>
    </ResponsiveContainer>
  );
}
