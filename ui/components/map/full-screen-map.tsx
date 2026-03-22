'use client'

import dynamic from 'next/dynamic'
import { Loader2 } from 'lucide-react'
import type { Container } from '@/lib/types'

// Dynamically import Leaflet map to avoid SSR issues
const LeafletMap = dynamic(
  () => import('./leaflet-map').then(mod => mod.LeafletMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-muted">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    ),
  }
)

interface FullScreenMapProps {
  containers: Container[]
  selectedContainer: Container | null
  onSelectContainer: (container: Container) => void
}

export function FullScreenMap({ containers, selectedContainer, onSelectContainer }: FullScreenMapProps) {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <LeafletMap
        containers={containers}
        selectedContainer={selectedContainer}
        onSelectContainer={onSelectContainer}
        showControls={true}
        interactive={true}
      />

      {/* Legend overlay */}
      <div className="absolute bottom-24 left-4 flex flex-col gap-1.5 rounded-lg bg-white/95 p-3 text-xs shadow-lg backdrop-blur-sm lg:bottom-6">
        <div className="mb-1 font-medium text-gray-900">Estado</div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[#22c55e]" />
          <span className="text-gray-600">OK</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[#f59e0b]" />
          <span className="text-gray-600">Advertencia</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[#ef4444]" />
          <span className="text-gray-600">Critico</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[#3b82f6]" />
          <span className="text-gray-600">En movimiento</span>
        </div>
      </div>
    </div>
  )
}
