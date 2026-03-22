'use client'

import { useMemo } from 'react'
import { Package, Activity, BatteryLow, AlertTriangle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useDevices } from '@/hooks/use-devices'

export function KpiCards() {
  const { containers, isLoading } = useDevices()

  const kpiData = useMemo(() => {
    const total = containers.length
    const inMotion = containers.filter(c => c.isMoving || c.status === 'moving').length
    const lowBattery = containers.filter(c => c.battery < 40).length
    const highCapacity = containers.filter(c => c.fillLevel > 80).length

    return [
      {
        label: 'Total Contenedores',
        value: total,
        icon: Package,
        trend: 'Dispositivos activos',
        trendUp: true,
        color: 'text-primary',
        bgColor: 'bg-primary/10',
      },
      {
        label: 'En Movimiento',
        value: inMotion,
        icon: Activity,
        trend: 'Activos ahora',
        trendUp: null,
        color: 'text-status-moving',
        bgColor: 'bg-status-moving/10',
      },
      {
        label: 'Bateria Baja',
        value: lowBattery,
        icon: BatteryLow,
        trend: 'Menos del 40%',
        trendUp: false,
        color: 'text-status-warning',
        bgColor: 'bg-status-warning/10',
      },
      {
        label: 'Capacidad Alta',
        value: highCapacity,
        icon: AlertTriangle,
        trend: 'Requieren atencion',
        trendUp: null,
        color: 'text-status-critical',
        bgColor: 'bg-status-critical/10',
      },
    ]
  }, [containers])

  if (isLoading && containers.length === 0) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-border bg-card">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-10 w-10 rounded-lg" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {kpiData.map((kpi) => (
        <Card key={kpi.label} className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  {kpi.label}
                </p>
                <p className="text-3xl font-bold text-foreground">{kpi.value}</p>
                <p className={`text-xs ${kpi.trendUp === true ? 'text-status-ok' : kpi.trendUp === false ? 'text-status-ok' : 'text-muted-foreground'}`}>
                  {kpi.trend}
                </p>
              </div>
              <div className={`rounded-lg p-2.5 ${kpi.bgColor}`}>
                <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
