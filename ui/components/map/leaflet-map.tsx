'use client'

import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Container, ContainerStatus } from '@/lib/types'

interface LeafletMapProps {
  containers: Container[]
  selectedContainer: Container | null
  onSelectContainer?: (container: Container) => void
  className?: string
  showControls?: boolean
  interactive?: boolean
}

const statusColors: Record<ContainerStatus, string> = {
  ok: '#22c55e',
  warning: '#f59e0b',
  critical: '#ef4444',
  moving: '#3b82f6',
}

// Default fallback center (San Luis, Argentina)
const DEFAULT_CENTER: [number, number] = [-33.3017, -66.3378]

// Calculate center from containers
function getMapCenter(containers: Container[]): [number, number] {
  if (containers.length === 0) return DEFAULT_CENTER
  
  const sumLat = containers.reduce((sum, c) => sum + c.lat, 0)
  const sumLng = containers.reduce((sum, c) => sum + c.lng, 0)
  
  return [sumLat / containers.length, sumLng / containers.length]
}

export function LeafletMap({
  containers,
  selectedContainer,
  onSelectContainer,
  className = '',
  showControls = true,
  interactive = true,
}: LeafletMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.Marker[]>([])
  const [isReady, setIsReady] = useState(false)

  // Track if we've centered the map on containers
  const hasCenteredRef = useRef(false)

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return
    
    const map = L.map(mapRef.current, {
      center: DEFAULT_CENTER,
      zoom: 15,
      zoomControl: showControls,
      scrollWheelZoom: interactive,
      dragging: interactive,
      touchZoom: interactive,
      doubleClickZoom: interactive,
    })

    // Use light-themed OpenStreetMap tiles (always light mode for maps)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map)

    mapInstanceRef.current = map
    setIsReady(true)

    return () => {
      map.remove()
      mapInstanceRef.current = null
      hasCenteredRef.current = false
    }
  }, [showControls, interactive])

  // Center map on containers when they first load
  useEffect(() => {
    if (!mapInstanceRef.current || !isReady || hasCenteredRef.current) return
    if (containers.length === 0) return
    
    const center = getMapCenter(containers)
    mapInstanceRef.current.setView(center, 15, { animate: false })
    hasCenteredRef.current = true
  }, [containers, isReady])

  // Update markers when containers change
  useEffect(() => {
    if (!mapInstanceRef.current || !isReady) return

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove())
    markersRef.current = []

    // Add new markers
    containers.forEach(container => {
      const isSelected = selectedContainer?.id === container.id
      const color = statusColors[container.status]
      
      // Create custom icon with larger size and active indicator
      const baseSize = 24
      const selectedSize = 32
      const size = isSelected ? selectedSize : baseSize
      
      const icon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div class="marker-container" style="position: relative; width: ${size}px; height: ${size}px;">
            ${/* Pulse ring for active/moving containers */''}
            <div style="
              position: absolute;
              inset: -4px;
              border-radius: 50%;
              background-color: ${color};
              opacity: 0.3;
              animation: marker-pulse 2s ease-in-out infinite;
            "></div>
            ${/* Main marker */''}
            <div style="
              position: absolute;
              inset: 0;
              background-color: ${color};
              border-radius: 50%;
              border: 3px solid white;
              box-shadow: 0 2px 8px rgba(0,0,0,0.4);
              ${isSelected ? 'box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.6), 0 2px 8px rgba(0,0,0,0.4);' : ''}
              display: flex;
              align-items: center;
              justify-content: center;
            ">
              <svg width="${size * 0.5}" height="${size * 0.5}" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </div>
          </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      })

      const marker = L.marker([container.lat, container.lng], { icon })
        .addTo(mapInstanceRef.current!)
        .bindPopup(`
          <div style="min-width: 150px;">
            <strong>${container.name || container.id}</strong><br/>
            <span style="color: #666;">${container.zone}</span><br/>
            <span style="color: ${color}; font-weight: 500;">${container.status.toUpperCase()}</span><br/>
            Bateria: ${container.battery ?? container.batteryLevel ?? 0}%<br/>
            Llenado: ${container.fillLevel}%
          </div>
        `)

      if (onSelectContainer) {
        marker.on('click', () => onSelectContainer(container))
      }

      markersRef.current.push(marker)
    })
  }, [containers, selectedContainer, isReady, onSelectContainer])

  // Pan to selected container
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedContainer || !isReady) return
    mapInstanceRef.current.setView([selectedContainer.lat, selectedContainer.lng], 16, {
      animate: true,
    })
  }, [selectedContainer, isReady])

  return (
    <>
      <style jsx global>{`
        @keyframes marker-pulse {
          0%, 100% { 
            opacity: 0.3; 
            transform: scale(1); 
          }
          50% { 
            opacity: 0.6; 
            transform: scale(1.4); 
          }
        }
        .custom-marker {
          background: transparent !important;
          border: none !important;
        }
        .marker-container {
          transition: transform 0.2s ease;
        }
        .marker-container:hover {
          transform: scale(1.15);
        }
        .leaflet-popup-content-wrapper {
          border-radius: 8px;
        }
        .leaflet-popup-content {
          margin: 12px;
          font-family: var(--font-sans);
          font-size: 13px;
          line-height: 1.5;
        }
        /* Ensure Leaflet map stays below modals/sheets */
        .leaflet-pane,
        .leaflet-control,
        .leaflet-top,
        .leaflet-bottom {
          z-index: 1 !important;
        }
        .leaflet-popup-pane {
          z-index: 2 !important;
        }
        .leaflet-control-zoom {
          z-index: 1 !important;
        }
      `}</style>
      <div ref={mapRef} className={`h-full w-full ${className}`} />
    </>
  )
}
