'use client'

import useSWR from 'swr'
import type { Container } from '@/lib/types'
import { containers as mockContainers } from '@/lib/mock-data'

interface DeviceTelemetry {
  id: string
  deviceId: number
  name: string
  lat: number
  lng: number
  speed: number
  battery: number
  status: 'ok' | 'warning' | 'critical' | 'moving'
  fillLevel: number
  zone: string
  lastSignal: string
}

interface DevicesResponse {
  devices: DeviceTelemetry[]
  error?: string
}

const fetcher = async (url: string) => {
  const res = await fetch(url)
  const data = await res.json()
  if (!res.ok) {
    console.log('[v0] API error response:', data)
    // Return the error but don't throw - let the hook fallback to mock data
    return { devices: [], error: data.error || 'API error', needsToken: data.needsToken }
  }
  return data
}

export function useDevices() {
  const { data, error, isLoading, mutate } = useSWR<DevicesResponse>(
    '/api/devices',
    fetcher,
    {
      refreshInterval: 30000,
      revalidateOnFocus: true,
      shouldRetryOnError: false,
    }
  )

  // If API returns devices, transform them to Container format
  // Otherwise fallback to mock data
  const hasApiDevices = data?.devices && data.devices.length > 0
  
  const containers: Container[] = hasApiDevices
    ? data.devices.map(device => ({
        id: device.id,
        name: device.name,
        zone: device.zone,
        lat: device.lat,
        lng: device.lng,
        battery: device.battery,
        batteryLevel: device.battery,
        fillLevel: device.fillLevel,
        signalStrength: 100,
        isMoving: device.status === 'moving',
        speed: device.speed,
        lastUpdate: new Date(device.lastSignal),
        lastSignal: device.lastSignal,
        status: device.status,
        deviceId: device.deviceId,
      }))
    : mockContainers

  return {
    devices: data?.devices || [],
    containers,
    isLoading,
    isError: error || data?.error,
    isUsingMockData: !hasApiDevices,
    refresh: mutate
  }
}
