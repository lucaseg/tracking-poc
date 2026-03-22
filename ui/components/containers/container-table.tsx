'use client'

import { useState } from 'react'
import { ArrowUpDown, Battery, Trash2, Signal } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { formatRelativeTime } from '@/lib/mock-data'
import type { Container, ContainerStatus } from '@/lib/types'

interface ContainerTableProps {
  containers: Container[]
  onSelectContainer: (container: Container) => void
}

type SortField = 'id' | 'zone' | 'battery' | 'fillLevel' | 'lastUpdate'
type SortDirection = 'asc' | 'desc'

const statusLabels: Record<ContainerStatus, string> = {
  ok: 'OK',
  warning: 'Advertencia',
  critical: 'Crítico',
  moving: 'En movimiento',
}

const statusStyles: Record<ContainerStatus, string> = {
  ok: 'bg-status-ok/20 text-status-ok border-status-ok/30',
  warning: 'bg-status-warning/20 text-status-warning border-status-warning/30',
  critical: 'bg-status-critical/20 text-status-critical border-status-critical/30',
  moving: 'bg-status-moving/20 text-status-moving border-status-moving/30',
}

function getIndicatorColor(value: number, type: 'battery' | 'fill' | 'signal'): string {
  if (type === 'battery' || type === 'signal') {
    if (value === 0) return 'text-status-critical'
    if (value <= 20) return 'text-status-critical'
    if (value <= 40) return 'text-status-warning'
    return 'text-status-ok'
  }
  // fill
  if (value >= 90) return 'text-status-critical'
  if (value >= 70) return 'text-status-warning'
  return 'text-status-ok'
}

export function ContainerTable({ containers, onSelectContainer }: ContainerTableProps) {
  const [sortField, setSortField] = useState<SortField>('id')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')

  const sortedContainers = [...containers].sort((a, b) => {
    let comparison = 0
    switch (sortField) {
      case 'id':
        comparison = a.id.localeCompare(b.id)
        break
      case 'zone':
        comparison = a.zone.localeCompare(b.zone)
        break
      case 'battery':
        comparison = a.battery - b.battery
        break
      case 'fillLevel':
        comparison = a.fillLevel - b.fillLevel
        break
      case 'lastUpdate':
        comparison = a.lastUpdate.getTime() - b.lastUpdate.getTime()
        break
    }
    return sortDirection === 'asc' ? comparison : -comparison
  })

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const SortHeader = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-3 h-8 text-muted-foreground hover:text-foreground"
      onClick={() => handleSort(field)}
    >
      {children}
      <ArrowUpDown className="ml-2 h-3 w-3" />
    </Button>
  )

  if (containers.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <div className="rounded-full bg-muted p-4 mb-4">
          <Trash2 className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">No se encontraron contenedores</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Intenta cambiar los filtros o la búsqueda
        </p>
      </div>
    )
  }

  return (
    <ScrollArea className="h-full">
      <Table>
        <TableHeader className="sticky top-0 bg-card z-10">
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="w-[120px]">
              <SortHeader field="id">ID</SortHeader>
            </TableHead>
            <TableHead className="min-w-[180px]">
              <SortHeader field="zone">Nombre / Zona</SortHeader>
            </TableHead>
            <TableHead className="w-[120px]">Estado</TableHead>
            <TableHead className="w-[100px]">
              <SortHeader field="battery">Batería</SortHeader>
            </TableHead>
            <TableHead className="w-[100px]">
              <SortHeader field="fillLevel">Llenado</SortHeader>
            </TableHead>
            <TableHead className="w-[140px]">
              <SortHeader field="lastUpdate">Última señal</SortHeader>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedContainers.map((container) => (
            <TableRow
              key={container.id}
              className="cursor-pointer border-border transition-colors hover:bg-muted/50"
              onClick={() => onSelectContainer(container)}
            >
              <TableCell className="font-medium text-foreground">
                {container.id}
              </TableCell>
              <TableCell>
                <div>
                  <p className="text-sm text-foreground truncate max-w-[200px]">
                    {container.name.split(' - ')[1] || container.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{container.zone}</p>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className={statusStyles[container.status]}>
                  {statusLabels[container.status]}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <Battery className={`h-4 w-4 ${getIndicatorColor(container.battery, 'battery')}`} />
                  <span className={`text-sm ${getIndicatorColor(container.battery, 'battery')}`}>
                    {container.battery}%
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <Trash2 className={`h-4 w-4 ${getIndicatorColor(container.fillLevel, 'fill')}`} />
                  <span className={`text-sm ${getIndicatorColor(container.fillLevel, 'fill')}`}>
                    {container.fillLevel}%
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <Signal className={`h-3.5 w-3.5 ${getIndicatorColor(container.signalStrength, 'signal')}`} />
                  <span className="text-sm text-muted-foreground">
                    {formatRelativeTime(container.lastUpdate)}
                  </span>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
  )
}

export function ContainerTableSkeleton() {
  return (
    <div className="space-y-2 p-4">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  )
}
