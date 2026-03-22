'use client'

import { useState, useMemo } from 'react'
import { Search, Filter, RefreshCw, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useDevices } from '@/hooks/use-devices'
import type { Container } from '@/lib/types'
import { FullScreenMap } from './full-screen-map'
import { ContainerDetailSheet } from './container-detail-sheet'

const zones = ['Todos', 'Norte', 'Centro', 'Sur', 'Este', 'Oeste']
const statuses = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'ok', label: 'OK' },
  { value: 'warning', label: 'Advertencia' },
  { value: 'critical', label: 'Crítico' },
  { value: 'moving', label: 'En movimiento' },
]

export function LiveMapContent() {
  const { containers, isLoading, refresh, isUsingMockData } = useDevices()
  const [selectedContainer, setSelectedContainer] = useState<Container | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedZone, setSelectedZone] = useState('Todos')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [isRefreshing, setIsRefreshing] = useState(false)

  const filteredContainers = useMemo(() => {
    return containers.filter((container) => {
      const matchesSearch = container.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        container.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesZone = selectedZone === 'Todos' || container.zone === selectedZone
      const matchesStatus = selectedStatus === 'all' || container.status === selectedStatus
      return matchesSearch && matchesZone && matchesStatus
    })
  }, [containers, searchQuery, selectedZone, selectedStatus])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await refresh()
    setIsRefreshing(false)
  }

  return (
    <div className="relative flex h-[calc(100vh-4rem)] flex-col lg:h-[calc(100vh-4rem)]">
      {/* Toolbar */}
      <div className="absolute left-14 right-4 top-4 z-10 flex flex-wrap items-center gap-2 rounded-lg bg-card/95 p-3 shadow-lg backdrop-blur-sm lg:left-16 lg:right-6">
        <div className="relative min-w-[140px] max-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-secondary border-border"
          />
        </div>
        
        <Select value={selectedZone} onValueChange={setSelectedZone}>
          <SelectTrigger className="w-[140px] bg-secondary border-border">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Zona" />
          </SelectTrigger>
          <SelectContent>
            {zones.map((zone) => (
              <SelectItem key={zone} value={zone}>{zone}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
          <SelectTrigger className="w-[160px] bg-secondary border-border">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            {statuses.map((status) => (
              <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Button
          variant="outline"
          size="icon"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="border-border bg-secondary"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span className="sr-only">Actualizar</span>
        </Button>
        
        <div className="hidden items-center gap-3 text-sm text-muted-foreground lg:flex">
          <span>{filteredContainers.length} contenedores</span>
          {isUsingMockData && (
            <span className="rounded-full bg-status-warning/20 px-2 py-0.5 text-xs text-status-warning">
              Demo
            </span>
          )}
        </div>
      </div>

      {/* Full Screen Map */}
      <FullScreenMap
        containers={filteredContainers}
        selectedContainer={selectedContainer}
        onSelectContainer={setSelectedContainer}
      />

      {/* Container Detail Sheet */}
      <ContainerDetailSheet
        container={selectedContainer}
        onClose={() => setSelectedContainer(null)}
      />
    </div>
  )
}
