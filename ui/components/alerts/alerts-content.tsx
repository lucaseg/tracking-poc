'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { 
  WifiOff, 
  BatteryWarning, 
  Trash2, 
  Move, 
  X, 
  ExternalLink,
  AlertTriangle,
  Bell
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { alerts, formatRelativeTime } from '@/lib/mock-data'
import type { Alert, AlertType, AlertSeverity } from '@/lib/types'

const alertIcons: Record<AlertType, typeof WifiOff> = {
  no_signal: WifiOff,
  low_battery: BatteryWarning,
  high_capacity: Trash2,
  unusual_movement: Move,
}

const alertTypeLabels: Record<AlertType, string> = {
  no_signal: 'Sin señal',
  low_battery: 'Batería baja',
  high_capacity: 'Capacidad alta',
  unusual_movement: 'Movimiento inusual',
}

const severityStyles: Record<AlertSeverity, { badge: string; icon: string; bg: string }> = {
  critical: {
    badge: 'bg-status-critical text-white',
    icon: 'text-status-critical',
    bg: 'bg-status-critical/10 border-status-critical/20',
  },
  warning: {
    badge: 'bg-status-warning text-white',
    icon: 'text-status-warning',
    bg: 'bg-status-warning/10 border-status-warning/20',
  },
  info: {
    badge: 'bg-muted text-muted-foreground',
    icon: 'text-muted-foreground',
    bg: 'bg-muted/50 border-border',
  },
}

const severityLabels: Record<AlertSeverity, string> = {
  critical: 'Crítico',
  warning: 'Advertencia',
  info: 'Info',
}

function AlertItem({ alert, onDismiss }: { alert: Alert; onDismiss?: (id: string) => void }) {
  const Icon = alertIcons[alert.type]
  const styles = severityStyles[alert.severity]

  return (
    <Card className={`border ${styles.bg}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 rounded-full bg-card p-2 ${styles.icon}`}>
            <Icon className="h-4 w-4" />
          </div>
          
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <Badge className={styles.badge}>
                {severityLabels[alert.severity]}
              </Badge>
              <Badge variant="outline" className="border-border">
                {alertTypeLabels[alert.type]}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {formatRelativeTime(alert.timestamp)}
              </span>
            </div>
            
            <p className="text-sm text-foreground mb-2">{alert.message}</p>
            
            <div className="flex items-center gap-2">
              <Link
                href={`/map?container=${alert.containerId}`}
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                {alert.containerId}
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
          
          {alert.isActive && onDismiss && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => onDismiss(alert.id)}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Descartar</span>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export function AlertsContent() {
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set())

  const activeAlerts = useMemo(() => 
    alerts.filter(a => a.isActive && !dismissedIds.has(a.id)),
    [dismissedIds]
  )
  
  const historicalAlerts = useMemo(() => 
    alerts.filter(a => !a.isActive || dismissedIds.has(a.id)),
    [dismissedIds]
  )

  const handleDismiss = (id: string) => {
    setDismissedIds(prev => new Set([...prev, id]))
  }

  const criticalCount = activeAlerts.filter(a => a.severity === 'critical').length
  const warningCount = activeAlerts.filter(a => a.severity === 'warning').length

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col p-4 lg:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Alertas</h1>
        <p className="text-sm text-muted-foreground">
          Gestión de alertas y notificaciones del sistema
        </p>
      </div>

      {/* Summary cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card className="border-status-critical/30 bg-status-critical/10">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="rounded-full bg-status-critical/20 p-2">
              <AlertTriangle className="h-5 w-5 text-status-critical" />
            </div>
            <div>
              <p className="text-2xl font-bold text-status-critical">{criticalCount}</p>
              <p className="text-xs text-status-critical/80">Alertas críticas</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-status-warning/30 bg-status-warning/10">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="rounded-full bg-status-warning/20 p-2">
              <Bell className="h-5 w-5 text-status-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold text-status-warning">{warningCount}</p>
              <p className="text-xs text-status-warning/80">Advertencias</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="rounded-full bg-muted p-2">
              <Bell className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{activeAlerts.length}</p>
              <p className="text-xs text-muted-foreground">Total activas</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="active" className="flex-1 flex flex-col min-h-0">
        <TabsList className="w-fit mb-4">
          <TabsTrigger value="active" className="gap-2">
            Activas
            {activeAlerts.length > 0 && (
              <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                {activeAlerts.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="history">Historial</TabsTrigger>
        </TabsList>
        
        <TabsContent value="active" className="flex-1 mt-0 min-h-0">
          <ScrollArea className="h-full pr-4">
            {activeAlerts.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center text-center">
                <div className="rounded-full bg-status-ok/20 p-4 mb-4">
                  <Bell className="h-8 w-8 text-status-ok" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Sin alertas activas</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Todos los contenedores funcionan correctamente
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeAlerts.map((alert) => (
                  <AlertItem 
                    key={alert.id} 
                    alert={alert} 
                    onDismiss={handleDismiss}
                  />
                ))}
              </div>
            )}
          </ScrollArea>
        </TabsContent>
        
        <TabsContent value="history" className="flex-1 mt-0 min-h-0">
          <ScrollArea className="h-full pr-4">
            {historicalAlerts.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center text-center">
                <div className="rounded-full bg-muted p-4 mb-4">
                  <Bell className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Sin historial</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Las alertas descartadas aparecerán aquí
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {historicalAlerts.map((alert) => (
                  <AlertItem key={alert.id} alert={alert} />
                ))}
              </div>
            )}
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  )
}
