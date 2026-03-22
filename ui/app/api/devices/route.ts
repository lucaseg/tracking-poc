import { NextResponse } from 'next/server'

// Device ID to container name mapping
const DEVICES: Record<number, string> = {
  7890876: "Contenedor 0001",
  7907128: "Contenedor 0002"
}

export interface DeviceTelemetry {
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

export async function GET() {
  const token = process.env.FLESPI_TOKEN
  
  if (!token) {
    return NextResponse.json(
      { error: 'FLESPI_TOKEN not configured', needsToken: true },
      { status: 500 }
    )
  }

  const deviceIds = Object.keys(DEVICES).join(',')
  
  try {
    const response = await fetch(
      `https://flespi.io/gw/devices/${deviceIds}/telemetry/position.latitude,position.longitude,position.speed,battery.level`,
      {
        headers: {
          'Authorization': `FlespiToken ${token}`
        },
        cache: 'no-store'
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Flespi API error:', response.status, errorText)
      return NextResponse.json(
        { error: `Flespi API error: ${response.status}` },
        { status: response.status }
      )
    }

    const data = await response.json()
    
    // Transform Flespi response to our format
    const devices: DeviceTelemetry[] = []
    
    if (data.result) {
      for (const device of data.result) {
        const deviceId = device.id
        const telemetry = device.telemetry || {}
        
        const lat = telemetry['position.latitude']?.value ?? -33.3
        const lng = telemetry['position.longitude']?.value ?? -66.35
        const speed = telemetry['position.speed']?.value ?? 0
        const battery = telemetry['battery.level']?.value ?? 100
        
        // Determine status based on speed and battery
        let status: 'ok' | 'warning' | 'critical' | 'moving' = 'ok'
        if (speed > 0) {
          status = 'moving'
        } else if (battery < 20) {
          status = 'critical'
        } else if (battery < 40) {
          status = 'warning'
        }
        
        // Use device ID to generate a deterministic fill level
        const fillLevel = (deviceId % 100)
        
        devices.push({
          id: `CNT-${String(devices.length + 1).padStart(3, '0')}`,
          deviceId,
          name: DEVICES[deviceId] || `Dispositivo ${deviceId}`,
          lat,
          lng,
          speed,
          battery: Math.round(battery),
          status,
          fillLevel,
          zone: 'Centro',
          lastSignal: new Date().toISOString()
        })
      }
    }

    return NextResponse.json({ devices })
  } catch (error) {
    console.error('Flespi fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch device data' },
      { status: 500 }
    )
  }
}
