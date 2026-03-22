'use client'

import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { zoneFillData } from '@/lib/mock-data'

const chartConfig = {
  avgFill: {
    label: 'Llenado Promedio',
    color: 'var(--chart-1)',
  },
}

function getBarColor(value: number): string {
  if (value >= 80) return 'var(--status-critical)'
  if (value >= 60) return 'var(--status-warning)'
  return 'var(--status-ok)'
}

export function ZoneFillChart() {
  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">
          Llenado Promedio por Zona
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[180px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={zoneFillData} layout="vertical" margin={{ left: 0, right: 16 }}>
              <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
              <YAxis 
                dataKey="zone" 
                type="category" 
                width={60} 
                tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
              />
              <ChartTooltip
                content={<ChartTooltipContent formatter={(value) => `${value}%`} />}
              />
              <Bar dataKey="avgFill" radius={[0, 4, 4, 0]} maxBarSize={24}>
                {zoneFillData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getBarColor(entry.avgFill)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
