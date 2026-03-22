'use client'

import { useState } from 'react'
import { TopNav } from './top-nav'
import { SidebarNav } from './sidebar-nav'
import { BottomNav } from './bottom-nav'

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      <TopNav onMenuClick={() => setSidebarOpen(true)} />
      <SidebarNav isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="pb-20 lg:ml-64 lg:pb-0">
        {children}
      </main>
      
      <BottomNav />
    </div>
  )
}
