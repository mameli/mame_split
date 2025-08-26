import { requireAuth } from '@/lib/auth'
import React from 'react'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth()
  
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold">MameSplit</h1>
          </div>
          <nav className="flex items-center gap-4">
            <a href="/groups" className="text-sm font-medium hover:underline">
              Groups
            </a>
          </nav>
        </div>
      </header>
      <main className="container py-6">
        {children}
      </main>
    </div>
  )
}