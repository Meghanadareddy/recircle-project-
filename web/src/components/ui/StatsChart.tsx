import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

interface ChartDataPoint {
  name: string;
  value: number;
  value2?: number;
}

interface StatsChartProps {
  data: ChartDataPoint[];
  type?: 'area' | 'bar';
  dataKey?: string;
  dataKey2?: string;
  height?: number;
}

const CustomChartTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-3 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-xl text-xs font-mono space-y-1">
        {label && <p className="font-bold text-zinc-600 dark:text-zinc-300">{label}</p>}
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color || entry.fill || '#10b981' }} className="font-semibold flex items-center justify-between gap-3">
            <span>{entry.name}:</span>
            <span className="font-bold">{entry.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const StatsChart: React.FC<StatsChartProps> = ({
  data,
  type = 'area',
  dataKey = 'value',
  dataKey2,
  height = 300,
}) => {
  return (
    <div style={{ width: '100%', height }} className="outline-none focus:outline-none select-none">
      <ResponsiveContainer className="outline-none focus:outline-none">
        {type === 'area' ? (
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} accessibilityLayer={false} className="outline-none focus:outline-none">
            <defs>
              <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3f3f46" opacity={0.2} />
            <XAxis dataKey="name" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomChartTooltip />} />
            <Area type="monotone" dataKey={dataKey} stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#emeraldGrad)" activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2, fill: '#fff' }} />
            {dataKey2 && <Area type="monotone" dataKey={dataKey2} stroke="#0284c7" strokeWidth={2} fillOpacity={0} />}
          </AreaChart>
        ) : (
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} accessibilityLayer={false} className="outline-none focus:outline-none">
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3f3f46" opacity={0.2} />
            <XAxis dataKey="name" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomChartTooltip />} />
            <Bar dataKey={dataKey} fill="#10b981" radius={[6, 6, 0, 0]} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};

export default StatsChart;
