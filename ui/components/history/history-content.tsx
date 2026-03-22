'use client'

import { useState, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import { Play, Square, MapPin, AlertTriangle, Calendar, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { containers, getContainerHistory, formatRelativeTime } from '@/lib/mock-data'

// Dynamically import route map to avoid SSR issues
const RouteMap = dynamic(
  () => import('@/components/map/route-map').then(mod => mod.RouteMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-muted rounded-lg">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    ),
  }
)

const eventIcons = {
  started: Play,
  stopped: Square,
  moving: MapPin,
  alert: AlertTriangle,
}

const eventLabels = {
  started: 'Inicio',
  stopped: 'Detenido',
  moving: 'En transito',
  alert: 'Alerta',
}

const eventStyles = {
  started: 'bg-status-ok/20 text-status-ok border-status-ok/30',
  stopped: 'bg-muted text-muted-foreground border-border',
  moving: 'bg-status-moving/20 text-status-moving border-status-moving/30',
  alert: 'bg-status-warning/20 text-status-warning border-status-warning/30',
}

const dateRanges = [
  { value: '6h', label: 'Ultimas 6 horas' },
  { value: '12h', label: 'Ultimas 12 horas' },
  { value: '24h', label: 'Ultimas 24 horas' },
  { value: '7d', label: 'Ultimos 7 dias' },
]

export function HistoryContent() {
  const searchParams = useSearchParams()
  const containerParam = searchParams.get('container')
  
  const [selectedContainerId, setSelectedContainerId] = useState<string>(
    containerParam || containers[0]?.id || ''
  )
  const [dateRange, setDateRange] = useState('24h')

  const selectedContainer = useMemo(
    () => containers.find(c => c.id === selectedContainerId),
    [selectedContainerId]
  )

  const historyEvents = useMemo(() => {
    if (!selectedContainer) return []
    return getContainerHistory(selectedContainer)
  }, [selectedContainer])

  // Filter events based on date range
  const filteredEvents = useMemo(() => {
    const now = Date.now()
    const rangeMs = {
      '6h': 6 * 60 * 60 * 1000,
      '12h': 12 * 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
    }[dateRange] || 24 * 60 * 60 * 1000

    return historyEvents.filter(e => now - e.timestamp.getTime() < rangeMs)
  }, [historyEvents, dateRange])

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col p-4 lg:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Historial de Movimiento</h1>
        <p className="text-sm text-muted-foreground">
          Trayectoria y eventos de los contenedores
        </p>
      </div>

      {/* Selectors */}
      <div className="mb-4 flex flex-wrap gap-4">
        <Select value={selectedContainerId} onValueChange={setSelectedContainerId}>
          <SelectTrigger className="w-[240px] bg-card border-border">
            <SelectValue placeholder="Seleccionar contenedor" />
          </SelectTrigger>
          <SelectContent className="max-h-[300px]">
            {containers.map((container) => (
              <SelectItem key={container.id} value={container.id}>
                {container.id} - {container.zone}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={dateRange} onValueChange={setDateRange}>
          <SelectTrigger className="w-[180px] bg-card border-border">
            <Calendar className="mr-2 h-4 w-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {dateRanges.map((range) => (
              <SelectItem key={range.value} value={range.value}>
                {range.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Main content grid */}
      <div className="flex-1 grid gap-4 lg:grid-cols-2 min-h-0">
        {/* Route Map */}
        <Card className="border-border bg-card flex flex-col min-h-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Ruta de {selectedContainerId}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 min-h-0">
            <div className="relative h-full w-full overflow-hidden rounded-lg">
              <RouteMap
                container={selectedContainer || null}
                events={filteredEvents}
              />
              
              {/* Container info overlay */}
              {selectedContainer && (
                <div className="absolute bottom-2 left-2 right-2 rounded-lg bg-white/95 p-3 shadow-lg backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{selectedContainer.name}</p>
                      <p className="text-xs text-gray-500">
                        {selectedContainer.lat.toFixed(5)}, {selectedContainer.lng.toFixed(5)}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs bg-white">
                      {filteredEvents.length} eventos
                    </Badge>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Timeline */}
        <Card className="border-border bg-card flex flex-col min-h-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Linea de Tiempo
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 min-h-0 p-0">
            <ScrollArea className="h-full">
              <div className="px-4 pb-4">
                {filteredEvents.length === 0 ? (
                  <div className="flex h-48 flex-col items-center justify-center text-center">
                    <div className="rounded-full bg-muted p-4 mb-4">
                      <MapPin className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">Sin eventos</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      No hay eventos en el rango seleccionado
                    </p>
                  </div>
                ) : (
                  <div className="relative">
                    {/* Timeline line */}
                    <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border" />
                    
                    <div className="space-y-4">
                      {filteredEvents.map((event) => {
                        const Icon = eventIcons[event.type]
                        return (
                          <div key={event.id} className="relative flex gap-4">
                            {/* Icon */}
                            <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${eventStyles[event.type]}`}>
                              <Icon className="h-4 w-4" />
                            </div>
                            
                            {/* Content */}
                            <div className="flex-1 pt-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="outline" className="text-xs">
                                  {eventLabels[event.type]}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {formatRelativeTime(event.timestamp)}
                                </span>
                              </div>
                              <p className="text-sm text-foreground">{event.description}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {event.lat.toFixed(5)}, {event.lng.toFixed(5)}
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
