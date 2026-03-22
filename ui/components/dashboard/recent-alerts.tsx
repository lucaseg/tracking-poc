'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { WifiOff, BatteryWarning, Trash2, Move } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { alerts, formatRelativeTime } from '@/lib/mock-data'
import type { AlertType, AlertSeverity } from '@/lib/types'

const alertIcons: Record<AlertType, typeof WifiOff> = {
  no_signal: WifiOff,
  low_battery: BatteryWarning,
  high_capacity: Trash2,
  unusual_movement: Move,
}

const severityStyles: Record<AlertSeverity, string> = {
  critical: 'bg-status-critical text-white',
  warning: 'bg-status-warning text-white',
  info: 'bg-muted text-muted-foreground',
}

export function RecentAlerts() {
  const [mounted, setMounted] = useState(false)
  const recentAlerts = alerts.filter(a => a.isActive).slice(0, 5)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold">Alertas Recientes</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/alerts" className="text-primary">
            Ver todas
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {recentAlerts.map((alert) => {
            const Icon = alertIcons[alert.type]
            return (
              <div
                key={alert.id}
                className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
              >
                <div className="mt-0.5 rounded-full bg-muted p-1.5">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge className={severityStyles[alert.severity]}>
                      {alert.severity === 'critical' ? 'Crítico' : alert.severity === 'warning' ? 'Advertencia' : 'Info'}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {mounted ? formatRelativeTime(alert.timestamp) : '--'}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm text-foreground">
                    {alert.message}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
