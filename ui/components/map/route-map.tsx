'use client'

import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Container, HistoryEvent } from '@/lib/types'

interface RouteMapProps {
  container: Container | null
  events: HistoryEvent[]
  className?: string
}

const eventColors = {
  started: '#22c55e',
  stopped: '#6b7280',
  moving: '#3b82f6',
  alert: '#f59e0b',
}

export function RouteMap({ container, events, className = '' }: RouteMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const [isReady, setIsReady] = useState(false)

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const map = L.map(mapRef.current, {
      center: container ? [container.lat, container.lng] : [-33.3017, -66.3378],
      zoom: 15,
      zoomControl: true,
    })

    // Light-themed tiles (always light mode)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map)

    mapInstanceRef.current = map
    setIsReady(true)

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [container])

  // Draw route and markers
  useEffect(() => {
    if (!mapInstanceRef.current || !isReady || events.length === 0) return

    const map = mapInstanceRef.current

    // Clear existing layers (except tile layer)
    map.eachLayer(layer => {
      if (!(layer instanceof L.TileLayer)) {
        map.removeLayer(layer)
      }
    })

    // Draw route polyline
    const routeCoords: [number, number][] = events.map(e => [e.lat, e.lng])
    
    if (routeCoords.length > 1) {
      L.polyline(routeCoords, {
        color: '#3b82f6',
        weight: 3,
        opacity: 0.7,
        dashArray: '10, 5',
      }).addTo(map)
    }

    // Add event markers
    events.forEach((event, index) => {
      const isLast = index === 0
      const color = eventColors[event.type]
      
      const icon = L.divIcon({
        className: 'route-marker',
        html: `
          <div style="
            width: ${isLast ? '16px' : '10px'};
            height: ${isLast ? '16px' : '10px'};
            background-color: ${color};
            border-radius: 50%;
            border: 2px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            ${isLast ? 'animation: pulse 1.5s ease-in-out infinite;' : ''}
          "></div>
        `,
        iconSize: [isLast ? 16 : 10, isLast ? 16 : 10],
        iconAnchor: [isLast ? 8 : 5, isLast ? 8 : 5],
      })

      L.marker([event.lat, event.lng], { icon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: var(--font-sans); font-size: 12px;">
            <strong>${event.type.charAt(0).toUpperCase() + event.type.slice(1)}</strong><br/>
            <span style="color: #666;">${event.description}</span><br/>
            <small style="color: #999;">${event.timestamp.toLocaleString('es-AR')}</small>
          </div>
        `)
    })

    // Fit bounds to show all events
    if (routeCoords.length > 0) {
      const bounds = L.latLngBounds(routeCoords)
      map.fitBounds(bounds, { padding: [30, 30] })
    }
  }, [events, isReady])

  return (
    <>
      <style jsx global>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.2); }
        }
        .route-marker {
          background: transparent !important;
          border: none !important;
        }
      `}</style>
      <div ref={mapRef} className={`h-full w-full ${className}`} />
    </>
  )
}
