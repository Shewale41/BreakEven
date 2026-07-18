import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer
} from 'recharts';
import { formatCurrency } from '../lib/finance';

interface Percentile {
  year: number;
  p10: number;
  p50: number;
  p90: number;
}

interface Props {
  data: Percentile[];
}

export default function FanChart({ data }: Props) {
  // recharts stacks areas, so we plot p10 as a transparent base and (p90 - p10) as the visible band
  const chartData = data.map((d) => ({
    ...d,
    band: d.p90 - d.p10
  }));

  return (
    <div className="h-[340px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData} margin={{ top: 10, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="2 6" stroke="currentColor" className="text-ink-100 dark:text-ink-800" />
          <XAxis
            dataKey="year"
            tickFormatter={(v) => `Y${v}`}
            tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => formatCurrency(v)}
            tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }}
            axisLine={false}
            tickLine={false}
            width={64}
          />
          <Tooltip
            formatter={(value: number, name: string) => {
              if (name === 'band') return [null, null];
              return [formatCurrency(value), name === 'p50' ? 'Median' : name];
            }}
            labelFormatter={(v) => `Year ${v}`}
            contentStyle={{ fontFamily: 'JetBrains Mono', fontSize: 12, borderRadius: 8 }}
          />
          <ReferenceLine y={0} stroke="#7a8a84" strokeDasharray="3 3" />
          <Area
            dataKey="p10"
            stackId="fan"
            stroke="none"
            fill="transparent"
            isAnimationActive={true}
            animationDuration={900}
          />
          <Area
            dataKey="band"
            stackId="fan"
            stroke="none"
            fill="#5c9179"
            fillOpacity={0.22}
            isAnimationActive={true}
            animationDuration={900}
            name="10th–90th percentile"
          />
          <Line
            dataKey="p50"
            stroke="#a8823a"
            strokeWidth={2.5}
            dot={false}
            isAnimationActive={true}
            animationDuration={1100}
            name="p50"
          />
        </ComposedChart>
      </ResponsiveContainer>
      <p className="text-[11px] text-ink-400 font-mono mt-1">
        Shaded band = 10th–90th percentile outcome across all simulated runs. Gold line = median. Above the dashed
        zero line, buying wins.
      </p>
    </div>
  );
}
