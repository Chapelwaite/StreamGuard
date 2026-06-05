import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

function makeTooltip(dataKey) {
  return function DarkTooltip({ active, payload, label }) {
    if (!active || !payload || !payload.length) return null;
    const point = payload.find((p) => p.dataKey === dataKey) || payload[0];
    return (
      <div className="rounded-lg border border-surface-border bg-surface-light px-3 py-2 shadow-lg">
        <p className="text-xs text-slate-400">{label}</p>
        <p className="mt-0.5 text-sm font-semibold text-brand-400">
          {Math.round(Number(point.value))} ms
        </p>
      </div>
    );
  };
}

/**
 * ResponseTimeLineChart — average response time over time.
 * props: { data: [{ date, avgMs }] | [{ date, ms }], dataKey = 'avgMs' }
 */
export default function ResponseTimeLineChart({ data = [], dataKey = 'avgMs' }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center text-sm text-slate-500">
        No response-time data
      </div>
    );
  }

  const Tip = makeTooltip(dataKey);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid stroke="#1f2a44" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: '#1f2a44' }}
        />
        <YAxis
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          width={44}
          unit="ms"
        />
        <Tooltip content={<Tip />} cursor={{ stroke: '#1f2a44', strokeWidth: 1 }} />
        <Line
          type="monotone"
          dataKey={dataKey}
          stroke="#22d3ee"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: '#22d3ee', stroke: '#0f172a', strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
