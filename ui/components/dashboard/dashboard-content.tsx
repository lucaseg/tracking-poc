'use client'

import { KpiCards } from './kpi-cards'
import { RecentAlerts } from './recent-alerts'
import { ZoneFillChart } from './zone-fill-chart'
import { MiniMap } from './mini-map'

export function DashboardContent() {
  return (
    <div className="p-4 lg:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Vista general del sistema de rastreo de contenedores
        </p>
      </div>

      <div className="space-y-6">
        {/* KPI Cards */}
        <KpiCards />

        {/* Main Grid: Mini Map + Alerts + Chart */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Mini Map */}
          <MiniMap />

          {/* Right Column: Alerts + Chart */}
          <div className="flex flex-col gap-6">
            <RecentAlerts />
            <ZoneFillChart />
          </div>
        </div>
      </div>
    </div>
  )
}
