'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { Maximize2, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useDevices } from '@/hooks/use-devices'

// Dynamically import Leaflet map to avoid SSR issues
const LeafletMap = dynamic(
  () => import('@/components/map/leaflet-map').then(mod => mod.LeafletMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-muted rounded-lg">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    ),
  }
)

export function MiniMap() {
  const { containers, isLoading } = useDevices()

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold">Mapa de Ubicaciones</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/map" className="flex items-center gap-1 text-primary">
            <Maximize2 className="h-4 w-4" />
            Expandir
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg">
          {isLoading && containers.length === 0 ? (
            <div className="flex h-full w-full items-center justify-center bg-muted rounded-lg">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <LeafletMap
              containers={containers}
              selectedContainer={null}
              showControls={false}
              interactive={false}
            />
          )}
          
          {/* Legend overlay */}
          <div className="absolute bottom-2 left-2 flex flex-wrap gap-2 rounded-md bg-white/90 p-2 text-[10px] shadow-sm backdrop-blur-sm">
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#22c55e]" />
              <span className="text-gray-600">OK</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#f59e0b]" />
              <span className="text-gray-600">Advertencia</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#ef4444]" />
              <span className="text-gray-600">Critico</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#3b82f6]" />
              <span className="text-gray-600">En movimiento</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
