'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Map, List, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { alerts } from '@/lib/mock-data'
import { Badge } from '@/components/ui/badge'

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/map', label: 'Mapa', icon: Map },
  { href: '/containers', label: 'Lista', icon: List },
  { href: '/alerts', label: 'Alertas', icon: AlertTriangle, showBadge: true },
]

export function BottomNav() {
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])

  const activeAlerts = alerts.filter(a => a.isActive).length

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card lg:hidden">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <div className="relative">
                <item.icon className="h-5 w-5" />
                {mounted && item.showBadge && activeAlerts > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -right-2 -top-1.5 h-4 min-w-4 justify-center px-1 text-[10px]"
                  >
                    {activeAlerts > 9 ? '9+' : activeAlerts}
                  </Badge>
                )}
              </div>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
