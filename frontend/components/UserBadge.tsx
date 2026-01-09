'use client'

import { useEffect, useState } from 'react'

export default function UserBadge() {
  const [email, setEmail] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const stored = window.localStorage.getItem('pb-user-email')
    setEmail(stored)
  }, [])

  const logout = () => {
    if (typeof window === 'undefined') return
    window.localStorage.removeItem('pb-user-email')
    window.location.href = '/'
  }

  if (!email) {
    return (
      <span className="hidden sm:inline-flex items-center rounded-full border border-border bg-muted px-2 py-1 text-[11px] text-muted-foreground">
        Guest
      </span>
    )
  }

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2 py-1 text-[11px] text-emerald-200">
      <span className="truncate max-w-[120px]">{email}</span>
      <button
        type="button"
        onClick={logout}
        className="text-[10px] text-emerald-300 hover:text-emerald-100"
      >
        Logout
      </button>
    </div>
  )
}

