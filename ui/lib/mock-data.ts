import type { Container, Alert, ZoneFillData, HistoryEvent, ContainerStatus } from './types'

const zones = ['Norte', 'Centro', 'Sur', 'Este', 'Oeste']
const barrios = [
  'Barrio Centro', 'Villa del Sur', 'Las Flores', 'San Martin', 'El Prado',
  'Los Alamos', 'La Victoria', 'San Jose', 'Nueva Espana', 'El Portal'
]

// San Luis, Argentina coordinates (approximate center)
export const SAN_LUIS_CENTER = { lat: -33.3017, lng: -66.3378 }

// Seeded random number generator for consistent SSR/CSR values
function seededRandom(seed: number): () => number {
  return function() {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }
}

function getRandomStatus(battery: number, fillLevel: number, isMoving: boolean, hasSignal: boolean): ContainerStatus {
  if (isMoving) return 'moving'
  if (!hasSignal || fillLevel > 90) return 'critical'
  if (battery < 20 || fillLevel > 70) return 'warning'
  return 'ok'
}

function generateContainers(count: number): Container[] {
  const containers: Container[] = []
  const random = seededRandom(12345) // Fixed seed for consistent results
  
  for (let i = 1; i <= count; i++) {
    const battery = Math.floor(random() * 100)
    const fillLevel = Math.floor(random() * 100)
    const isMoving = random() < 0.08
    const hasSignal = random() > 0.05
    const signalStrength = hasSignal ? Math.floor(random() * 60) + 40 : 0
    
    containers.push({
      id: `CNT-${String(i).padStart(3, '0')}`,
      name: `Contenedor #${String(i).padStart(3, '0')} - ${barrios[i % barrios.length]}`,
      zone: zones[i % zones.length],
      lat: SAN_LUIS_CENTER.lat + (random() - 0.5) * 0.08,
      lng: SAN_LUIS_CENTER.lng + (random() - 0.5) * 0.08,
      battery,
      fillLevel,
      signalStrength,
      isMoving,
      lastUpdate: new Date('2026-03-19T10:00:00Z'),
      status: getRandomStatus(battery, fillLevel, isMoving, hasSignal)
    })
  }
  
  return containers
}

function generateAlerts(containers: Container[]): Alert[] {
  const alerts: Alert[] = []
  let alertId = 1
  const random = seededRandom(54321) // Fixed seed
  
  containers.forEach(container => {
    if (container.signalStrength === 0) {
      alerts.push({
        id: `ALR-${String(alertId++).padStart(3, '0')}`,
        containerId: container.id,
        containerName: container.name,
        type: 'no_signal',
        severity: 'critical',
        message: `${container.id} sin senal hace ${Math.floor(random() * 4) + 1}h`,
        timestamp: new Date('2026-03-19T09:30:00Z'),
        isActive: true
      })
    }
    
    if (container.battery < 15) {
      alerts.push({
        id: `ALR-${String(alertId++).padStart(3, '0')}`,
        containerId: container.id,
        containerName: container.name,
        type: 'low_battery',
        severity: 'critical',
        message: `${container.id} bateria critica (${container.battery}%)`,
        timestamp: new Date('2026-03-19T09:00:00Z'),
        isActive: true
      })
    } else if (container.battery < 25) {
      alerts.push({
        id: `ALR-${String(alertId++).padStart(3, '0')}`,
        containerId: container.id,
        containerName: container.name,
        type: 'low_battery',
        severity: 'warning',
        message: `${container.id} bateria baja (${container.battery}%)`,
        timestamp: new Date('2026-03-19T08:30:00Z'),
        isActive: true
      })
    }
    
    if (container.fillLevel > 90) {
      alerts.push({
        id: `ALR-${String(alertId++).padStart(3, '0')}`,
        containerId: container.id,
        containerName: container.name,
        type: 'high_capacity',
        severity: 'critical',
        message: `${container.id} al ${container.fillLevel}% de capacidad`,
        timestamp: new Date('2026-03-19T09:45:00Z'),
        isActive: true
      })
    } else if (container.fillLevel > 75) {
      alerts.push({
        id: `ALR-${String(alertId++).padStart(3, '0')}`,
        containerId: container.id,
        containerName: container.name,
        type: 'high_capacity',
        severity: 'warning',
        message: `${container.id} al ${container.fillLevel}% de capacidad`,
        timestamp: new Date('2026-03-19T08:00:00Z'),
        isActive: true
      })
    }
    
    if (container.isMoving && random() > 0.7) {
      alerts.push({
        id: `ALR-${String(alertId++).padStart(3, '0')}`,
        containerId: container.id,
        containerName: container.name,
        type: 'unusual_movement',
        severity: 'warning',
        message: `${container.id} movimiento inusual detectado`,
        timestamp: new Date('2026-03-19T09:15:00Z'),
        isActive: true
      })
    }
  })
  
  // Add some historical alerts
  const historicalDates = [
    '2026-03-18T14:00:00Z',
    '2026-03-18T10:30:00Z',
    '2026-03-17T16:00:00Z',
    '2026-03-17T09:00:00Z',
    '2026-03-16T15:30:00Z',
    '2026-03-16T11:00:00Z',
    '2026-03-15T14:00:00Z',
    '2026-03-15T08:30:00Z',
    '2026-03-14T12:00:00Z',
    '2026-03-14T09:00:00Z',
  ]
  
  for (let i = 0; i < 10; i++) {
    const containerIndex = (i * 7) % containers.length
    const container = containers[containerIndex]
    const types: Alert['type'][] = ['no_signal', 'low_battery', 'high_capacity', 'unusual_movement']
    const severities: Alert['severity'][] = ['critical', 'warning', 'info']
    
    alerts.push({
      id: `ALR-${String(alertId++).padStart(3, '0')}`,
      containerId: container.id,
      containerName: container.name,
      type: types[i % types.length],
      severity: severities[i % severities.length],
      message: `Alerta historica para ${container.id}`,
      timestamp: new Date(historicalDates[i]),
      isActive: false
    })
  }
  
  return alerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

function generateHistoryEvents(container: Container): HistoryEvent[] {
  const events: HistoryEvent[] = []
  let eventId = 1
  const random = seededRandom(parseInt(container.id.replace('CNT-', '')))
  
  const eventTypes = ['started', 'stopped', 'moving', 'alert'] as const
  
  for (let i = 0; i < 24; i++) {
    const eventType = eventTypes[i % eventTypes.length]
    const hour = 23 - i
    
    events.push({
      id: `EVT-${String(eventId++).padStart(3, '0')}`,
      containerId: container.id,
      type: eventType,
      lat: container.lat + (random() - 0.5) * 0.01,
      lng: container.lng + (random() - 0.5) * 0.01,
      timestamp: new Date(`2026-03-19T${String(hour).padStart(2, '0')}:${String(Math.floor(random() * 60)).padStart(2, '0')}:00Z`),
      description: eventType === 'started' ? 'Inicio de movimiento' :
                   eventType === 'stopped' ? 'Detenido' :
                   eventType === 'moving' ? 'En transito' : 'Alerta generada'
    })
  }
  
  return events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

function calculateZoneFillData(containers: Container[]): ZoneFillData[] {
  const zoneData: Record<string, { total: number; count: number }> = {}
  
  zones.forEach(zone => {
    zoneData[zone] = { total: 0, count: 0 }
  })
  
  containers.forEach(container => {
    zoneData[container.zone].total += container.fillLevel
    zoneData[container.zone].count++
  })
  
  return zones.map(zone => ({
    zone,
    avgFill: zoneData[zone].count > 0 
      ? Math.round(zoneData[zone].total / zoneData[zone].count) 
      : 0
  }))
}

// Generate data with seeded randomness for consistent SSR/CSR
export const containers = generateContainers(156)
export const alerts = generateAlerts(containers)
export const zoneFillData = calculateZoneFillData(containers)
export const getContainerHistory = generateHistoryEvents

// KPI calculations - deterministic based on generated containers
export const kpis = {
  total: containers.length,
  inMotion: containers.filter(c => c.isMoving).length,
  lowBattery: containers.filter(c => c.battery < 20).length,
  highCapacity: containers.filter(c => c.fillLevel > 80).length,
}

// Helper to get container by ID
export function getContainerById(id: string): Container | undefined {
  return containers.find(c => c.id === id)
}

// Helper to format relative time
export function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)
  
  if (diffMins < 1) return 'hace un momento'
  if (diffMins < 60) return `hace ${diffMins} min`
  if (diffHours < 24) return `hace ${diffHours}h`
  return `hace ${diffDays}d`
}
