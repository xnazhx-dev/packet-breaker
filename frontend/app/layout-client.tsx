 'use client'

import Image from 'next/image'
import ThemeToggle from '@/components/ThemeToggle'
import ChatSidebar from '@/components/chat/ChatSidebar'
import { useEffect, useState } from 'react'

export default function LayoutClient({ children }: { children: React.ReactNode }) {
  const [userEmail, setUserEmail] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const email = window.localStorage.getItem('pb-user-email')
      setUserEmail(email)
    }
  }, [])

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-900/95 backdrop-blur sticky top-0 z-50">
        <div className="px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <a href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center overflow-hidden shadow-lg flex-shrink-0">
                {/* Uses New Project.png from /public as the app icon */}
                <Image
                  src="/New-Project.png"
                  alt="Packet Breaker"
                  width={36}
                  height={36}
                  className="h-9 w-9 object-cover"
                />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-semibold text-white">Packet Breaker</span>
                <span className="text-xs text-slate-400 hidden sm:inline">AI assistant with extended tools</span>
              </div>
            </a>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800 px-2.5 py-1 text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {process.env.NEXT_PUBLIC_MODEL_NAME || 'Packet Breaker'}
            </span>
            <ThemeToggle />
            {userEmail ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex text-slate-300 px-2 py-1 rounded-md bg-slate-800 text-[11px]">{userEmail}</span>
                <a
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      window.localStorage.removeItem('pb-user-email')
                      window.location.href = '/'
                    }
                  }}
                  href="#"
                  className="inline-flex items-center justify-center rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-white hover:bg-slate-700 transition-colors text-xs"
                >
                  Logout
                </a>
              </div>
            ) : (
              <>
                <a href="/auth/login" className="inline-flex items-center justify-center rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-white hover:bg-slate-700 transition-colors">Login</a>
                <a href="/auth/signup" className="inline-flex items-center justify-center rounded-md bg-emerald-500 text-white px-3 py-1.5 font-semibold hover:bg-emerald-600 transition-colors">Sign up</a>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main content with sidebar and chat */}
      <div className="flex flex-1 overflow-hidden">
        <ChatSidebar />

        {/* Main content area */}
        <main className="flex-1 bg-slate-900 overflow-hidden">{children}</main>
      </div>
    </div>
  )
}
