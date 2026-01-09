"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import ChatInterface from '@/components/chat/ChatInterface'

export default function Home() {
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const email = window.localStorage.getItem('pb-user-email')
      const verified = window.localStorage.getItem('pb-user-verified')
      
      if (!email || !verified) {
        router.push('/auth/login')
        return
      }
      
      setUserEmail(email)
    }
  }, [router])

  if (!userEmail) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-slate-900">
      <div className="flex-1 min-h-0 relative overflow-hidden">
        <ChatInterface />
      </div>
    </div>
  )
}
