'use client'

import { useState, useMemo } from 'react'
import { Search, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useDevices } from '@/hooks/use-devices'
import type { Container } from '@/lib/types'
import { ContainerTable } from './container-table'
import { ContainerDetailSheet } from '@/components/map/container-detail-sheet'

const filterPills = [
  { value: 'all', label: 'Todos' },
  { value: 'critical', label: 'Críticos' },
  { value: 'no_signal', label: 'Sin señal' },
  { value: 'moving', label: 'En movimiento' },
]

export function ContainerListContent() {
  const { containers, isLoading } = useDevices()
  const [selectedContainer, setSelectedContainer] = useState<Container | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')

  const filteredContainers = useMemo(() => {
    return containers.filter((container) => {
      const matchesSearch = container.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        container.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        container.zone.toLowerCase().includes(searchQuery.toLowerCase())
      
      let matchesFilter = true
      if (activeFilter === 'critical') {
        matchesFilter = container.status === 'critical' || container.fillLevel > 80 || container.battery < 20
      } else if (activeFilter === 'no_signal') {
        matchesFilter = container.signalStrength === 0
      } else if (activeFilter === 'moving') {
        matchesFilter = container.isMoving
      }
      
      return matchesSearch && matchesFilter
    })
  }, [containers, searchQuery, activeFilter])

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col p-4 lg:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Lista de Contenedores</h1>
        <p className="text-sm text-muted-foreground">
          {filteredContainers.length} de {containers.length} contenedores
        </p>
      </div>

      {/* Search and Filters */}
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por ID, nombre o zona..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-card border-border"
          />
        </div>
        
        <div className="flex flex-wrap gap-2">
          {filterPills.map((filter) => (
            <Button
              key={filter.value}
              variant={activeFilter === filter.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveFilter(filter.value)}
              className={activeFilter === filter.value ? '' : 'border-border bg-card'}
            >
              {filter.label}
              {filter.value !== 'all' && (
                <span className="ml-1.5 text-xs opacity-70">
                  ({containers.filter(c => {
                    if (filter.value === 'critical') return c.status === 'critical' || c.fillLevel > 80 || c.battery < 20
                    if (filter.value === 'no_signal') return c.signalStrength === 0
                    if (filter.value === 'moving') return c.isMoving
                    return true
                  }).length})
                </span>
              )}
            </Button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-hidden rounded-lg border border-border bg-card">
        {isLoading && containers.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <ContainerTable
            containers={filteredContainers}
            onSelectContainer={setSelectedContainer}
          />
        )}
      </div>

      {/* Container Detail Sheet */}
      <ContainerDetailSheet
        container={selectedContainer}
        onClose={() => setSelectedContainer(null)}
      />
    </div>
  )
}
