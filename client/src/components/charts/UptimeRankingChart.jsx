import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

function RankingTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0].payload || {};
  return (
    <div className="rounded-lg border border-surface-border bg-surface-light px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-slate-200">{row.name}</p>
      <p className="mt-0.5 text-sm font-semibold text-brand-400">
        {row.incidents} {row.incidents === 1 ? 'incident' : 'incidents'}
      </p>
      {row.uptimePercent !== undefined && row.uptimePercent !== null ? (
        <p className="text-xs text-slate-400">{Number(row.uptimePercent).toFixed(1)}% uptime</p>
      ) : null}
    </div>
  );
}

const truncate = (value) => {
  const s = String(value ?? '');
  return s.length > 18 ? `${s.slice(0, 17)}…` : s;
};

/**
 * UptimeRankingChart — horizontal bars of incidents per channel.
 * props: { data: [{ name, incidents, uptimePercent }] }
 */
export default function UptimeRankingChart({ data = [] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center text-sm text-slate-500">
        No ranking data
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        layout="vertical"
        data={data}
        margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
      >
        <CartesianGrid stroke="#1f2a44" strokeDasharray="3 3" horizontal={false} />
        <XAxis
          type="number"
          allowDecimals={false}
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: '#1f2a44' }}
        />
        <YAxis
          type="category"
          dataKey="name"
          tickFormatter={truncate}
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          width={110}
        />
        <Tooltip content={<RankingTooltip />} cursor={{ fill: 'rgba(34,211,238,0.06)' }} />
        <Bar dataKey="incidents" fill="#22d3ee" radius={[0, 4, 4, 0]} maxBarSize={26} />
      </BarChart>
    </ResponsiveContainer>
  );
}
