'use client'

import { useState, KeyboardEvent, useRef, useEffect } from 'react'
import { Send } from 'lucide-react'

interface ChatInputProps {
  onSend: (message: string) => void
  disabled?: boolean
}

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Listen for external fill/focus/send events
  useEffect(() => {
    if (typeof window === 'undefined') return
    const onFill = (e: Event) => {
      const detail = (e as CustomEvent).detail || {}
      const text = detail.text as string | undefined
      const send = !!detail.send

      if (typeof text === 'string') {
        // update visible input immediately
        setInput(text)
        // focus textarea
        setTimeout(() => {
          if (textareaRef.current) textareaRef.current.focus()
        }, 0)

        // if caller asked to send immediately, call onSend(text) directly
        if (send) {
          // avoid relying on state update timing — call onSend with provided text
          try {
            onSend(text)
          } catch (e) {
            // swallow any error from parent handler
          }
          // also notify UI immediately that messages exist (hide overlay)
          try {
            window.dispatchEvent(new CustomEvent('pb-has-messages', { detail: { hasMessages: true } }))
          } catch (e) {}
          // clear the input after sending
          setInput('')
        }
      } else if (send) {
        // just focus and send current input
        setTimeout(() => {
          if (textareaRef.current) textareaRef.current.focus()
          if (input.trim()) handleSend()
        }, 0)
      }
    }

    window.addEventListener('pb-fill-input', onFill as EventListener)
    return () => window.removeEventListener('pb-fill-input', onFill as EventListener)
  }, [input, disabled, onSend])

  // Auto-grow textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px'
    }
  }, [input])

  const handleSend = () => {
    if (input.trim() && !disabled) {
      onSend(input)
      setInput('')
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    }
  }

  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-slate-700/50 bg-gradient-to-t from-slate-900 to-slate-900/80 p-4 sm:p-6 backdrop-blur-sm">
      <div className="flex gap-3 max-w-4xl mx-auto">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Message Packet Breaker..."
          className="flex-1 resize-none bg-slate-800/50 text-white px-5 py-3.5 rounded-xl border border-slate-700/50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 hover:border-slate-600"
          rows={1}
          style={{ maxHeight: '200px', minHeight: '48px' }}
          disabled={disabled}
        />
        <button
          onClick={handleSend}
          disabled={disabled || !input.trim()}
          className="px-5 py-3.5 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-xl hover:from-emerald-500 hover:to-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center flex-shrink-0 h-fit shadow-lg hover:shadow-emerald-500/30 active:scale-95"
          title="Send message (Enter)"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
      <p className="text-xs text-slate-600 mt-3 max-w-4xl mx-auto text-center">
        Packet Breaker can make mistakes. Always verify important information.
      </p>
    </div>
  )
}
