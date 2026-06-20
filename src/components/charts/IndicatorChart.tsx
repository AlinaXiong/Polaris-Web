import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { IndicatorMetric, IndicatorSeriesResponse } from '@/api/types'
import { Card, CardContent } from '@/components/ui/card'

type IndicatorChartProps = {
  series: Array<{
    metric: IndicatorMetric
    label: string
    color: string
    data: IndicatorSeriesResponse
  }>
}

export function IndicatorChart({ series }: IndicatorChartProps) {
  const rowsByDate = new Map<string, Record<string, string | number | null>>()
  series.forEach((item) => {
    item.data.dates.forEach((date, index) => {
      const row = rowsByDate.get(date) ?? { date }
      row[item.metric] = item.data.values[index]
      rowsByDate.set(date, row)
    })
  })
  const rows = Array.from(rowsByDate.values()).sort((left, right) =>
    String(left.date).localeCompare(String(right.date)),
  )

  return (
    <Card>
      <CardContent className="h-80 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ left: 8, right: 16, top: 16, bottom: 8 }}>
            <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} />
            <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                background: '#ffffff',
                border: '1px solid rgba(148,163,184,0.35)',
                borderRadius: 8,
                color: '#0f172a',
              }}
            />
            {series.map((item) => (
              <Line
                key={item.metric}
                type="monotone"
                dataKey={item.metric}
                name={item.label}
                stroke={item.color}
                strokeWidth={2}
                dot={false}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
