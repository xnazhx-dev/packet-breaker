'use client'

// Theme is locked to dark/green now; this is just a static icon.
import { Moon } from 'lucide-react'

export default function ThemeToggle() {
  return (
    <div className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
      <Moon className="h-4 w-4" />
    </div>
  )
}


