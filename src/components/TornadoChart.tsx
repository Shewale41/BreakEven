import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from 'recharts';
import { SensitivityRow } from '../lib/sensitivity';
import { formatCurrency } from '../lib/finance';

interface Props {
  rows: SensitivityRow[];
}

export default function TornadoChart({ rows }: Props) {
  const data = rows.map((r) => ({
    label: r.label,
    lowDelta: Math.min(r.low - r.baseline, r.high - r.baseline),
    highDelta: Math.max(r.low - r.baseline, r.high - r.baseline)
  }));

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 4 }}>
          <CartesianGrid strokeDasharray="2 6" stroke="currentColor" className="text-ink-100 dark:text-ink-800" horizontal={false} />
          <XAxis
            type="number"
            tickFormatter={(v) => formatCurrency(v)}
            tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={130}
            tick={{ fontSize: 11, fontFamily: 'Inter' }}
            axisLine={false}
            tickLine={false}
          />
          <ReferenceLine x={0} stroke="#7a8a84" />
          <Tooltip
            formatter={(value: number) => formatCurrency(value)}
            contentStyle={{ fontFamily: 'JetBrains Mono', fontSize: 12, borderRadius: 8 }}
          />
          <Bar dataKey="lowDelta" stackId="t" fill="#5c9179" fillOpacity={0.55} radius={[3, 0, 0, 3]} isAnimationActive animationDuration={700} />
          <Bar dataKey="highDelta" stackId="t" fill="#a8823a" fillOpacity={0.75} radius={[0, 3, 3, 0]} isAnimationActive animationDuration={700} />
        </BarChart>
      </ResponsiveContainer>
      <p className="text-[11px] text-ink-400 font-mono mt-1">
        How much the outcome swings when each input moves independently, holding everything else at your current
        values. Longer bar = bigger lever.
      </p>
    </div>
  );
}
