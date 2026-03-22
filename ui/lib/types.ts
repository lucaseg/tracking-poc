export type ContainerStatus = 'ok' | 'warning' | 'critical' | 'moving'

export interface Container {
  id: string
  name: string
  zone: string
  lat: number
  lng: number
  battery: number
  batteryLevel: number // alias for battery for compatibility
  fillLevel: number
  signalStrength: number
  isMoving: boolean
  lastUpdate: Date
  lastSignal: string
  speed: number
  status: ContainerStatus
  deviceId?: number
}

export type AlertSeverity = 'critical' | 'warning' | 'info'
export type AlertType = 'no_signal' | 'low_battery' | 'high_capacity' | 'unusual_movement'

export interface Alert {
  id: string
  containerId: string
  containerName: string
  type: AlertType
  severity: AlertSeverity
  message: string
  timestamp: Date
  isActive: boolean
}

export interface HistoryEvent {
  id: string
  containerId: string
  type: 'started' | 'stopped' | 'moving' | 'alert'
  lat: number
  lng: number
  timestamp: Date
  description: string
}

export interface ZoneFillData {
  zone: string
  avgFill: number
}
