'use client'

import Link from 'next/link'
import { Battery, Trash2, Signal, MapPin, Clock, History, X } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from '@/components/ui/drawer'
import { useIsMobile } from '@/hooks/use-mobile'
import { formatRelativeTime } from '@/lib/mock-data'
import type { Container, ContainerStatus } from '@/lib/types'

interface ContainerDetailSheetProps {
  container: Container | null
  onClose: () => void
}

const statusLabels: Record<ContainerStatus, string> = {
  ok: 'OK',
  warning: 'Advertencia',
  critical: 'Crítico',
  moving: 'En movimiento',
}

const statusStyles: Record<ContainerStatus, string> = {
  ok: 'bg-status-ok text-white',
  warning: 'bg-status-warning text-white',
  critical: 'bg-status-critical text-white',
  moving: 'bg-status-moving text-white',
}

function getProgressColor(value: number, type: 'battery' | 'fill'): string {
  if (type === 'battery') {
    if (value <= 20) return 'bg-status-critical'
    if (value <= 40) return 'bg-status-warning'
    return 'bg-status-ok'
  }
  // fill
  if (value >= 90) return 'bg-status-critical'
  if (value >= 70) return 'bg-status-warning'
  return 'bg-status-ok'
}

function ContainerDetail({ container, onClose }: { container: Container; onClose: () => void }) {
  return (
    <div className="flex flex-col gap-4">
      {/* Header info */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Badge className={statusStyles[container.status]}>
            {statusLabels[container.status]}
          </Badge>
          {container.isMoving && (
            <Badge variant="outline" className="border-status-moving text-status-moving animate-pulse">
              En movimiento
            </Badge>
          )}
        </div>
        <h3 className="text-lg font-semibold text-foreground">{container.id}</h3>
        <p className="text-sm text-muted-foreground">{container.name}</p>
      </div>

      {/* Location info */}
      <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-3">
        <MapPin className="mt-0.5 h-4 w-4 text-primary" />
        <div>
          <p className="text-sm font-medium text-foreground">Zona {container.zone}</p>
          <p className="text-xs text-muted-foreground">
            {container.lat.toFixed(5)}, {container.lng.toFixed(5)}
          </p>
        </div>
      </div>

      {/* Status indicators */}
      <div className="space-y-4">
        {/* Battery */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Battery className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-foreground">Batería</span>
            </div>
            <span className={`text-sm font-medium ${container.battery <= 20 ? 'text-status-critical' : container.battery <= 40 ? 'text-status-warning' : 'text-status-ok'}`}>
              {container.battery}%
            </span>
          </div>
          <Progress 
            value={container.battery} 
            className="h-2 bg-muted"
            indicatorClassName={getProgressColor(container.battery, 'battery')}
          />
        </div>

        {/* Fill Level */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trash2 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-foreground">Nivel de llenado</span>
            </div>
            <span className={`text-sm font-medium ${container.fillLevel >= 90 ? 'text-status-critical' : container.fillLevel >= 70 ? 'text-status-warning' : 'text-status-ok'}`}>
              {container.fillLevel}%
            </span>
          </div>
          <Progress 
            value={container.fillLevel} 
            className="h-2 bg-muted"
            indicatorClassName={getProgressColor(container.fillLevel, 'fill')}
          />
        </div>

        {/* Signal Strength */}
        <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
          <div className="flex items-center gap-2">
            <Signal className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-foreground">Señal</span>
          </div>
          <span className={`text-sm font-medium ${container.signalStrength === 0 ? 'text-status-critical' : container.signalStrength < 50 ? 'text-status-warning' : 'text-status-ok'}`}>
            {container.signalStrength === 0 ? 'Sin señal' : `${container.signalStrength}%`}
          </span>
        </div>
      </div>

      {/* Last update */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Clock className="h-4 w-4" />
        <span>Última actualización: {formatRelativeTime(container.lastUpdate)}</span>
      </div>

      {/* Mini map placeholder */}
      <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-[#1a1d27]">
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(to right, var(--border) 1px, transparent 1px),
              linear-gradient(to bottom, var(--border) 1px, transparent 1px)
            `,
            backgroundSize: '15px 15px',
          }}
        />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className={`h-4 w-4 rounded-full ${container.status === 'ok' ? 'bg-status-ok' : container.status === 'warning' ? 'bg-status-warning' : container.status === 'critical' ? 'bg-status-critical' : 'bg-status-moving'} ${container.isMoving ? 'animate-pulse' : ''} ring-2 ring-white`} />
        </div>
        <div className="absolute bottom-2 right-2 rounded bg-card/80 px-2 py-1 text-[10px] text-muted-foreground backdrop-blur-sm">
          {container.lat.toFixed(4)}, {container.lng.toFixed(4)}
        </div>
      </div>

      {/* Actions */}
      <Button asChild className="w-full">
        <Link href={`/history?container=${container.id}`}>
          <History className="mr-2 h-4 w-4" />
          Ver historial
        </Link>
      </Button>
    </div>
  )
}

export function ContainerDetailSheet({ container, onClose }: ContainerDetailSheetProps) {
  const isMobile = useIsMobile()

  if (!container) return null

  if (isMobile) {
    return (
      <Drawer open={!!container} onOpenChange={(open) => !open && onClose()}>
        <DrawerContent className="max-h-[85vh] px-2">
          <DrawerHeader className="px-4 text-left">
            <DrawerTitle>Detalle del Contenedor</DrawerTitle>
            <DrawerDescription>Información en tiempo real</DrawerDescription>
          </DrawerHeader>
          <div className="overflow-y-auto px-6 pb-8">
            <ContainerDetail container={container} onClose={onClose} />
          </div>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Sheet open={!!container} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-[400px] overflow-y-auto p-6 sm:max-w-md">
        <SheetHeader className="mb-4">
          <SheetTitle>Detalle del Contenedor</SheetTitle>
          <SheetDescription>Información en tiempo real</SheetDescription>
        </SheetHeader>
        <div className="mt-2">
          <ContainerDetail container={container} onClose={onClose} />
        </div>
      </SheetContent>
    </Sheet>
  )
}
