'use client'

import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface ChatSidebarItem {
  id: string
  title: string
  createdAt: string
}

const CHATS_KEY = 'pb-chats'

export default function ChatSidebar() {
  const [items, setItems] = useState<ChatSidebarItem[]>([])
  const router = useRouter()

  useEffect(() => {
    if (typeof window === 'undefined') return
    const raw = window.localStorage.getItem(CHATS_KEY)
    let list: ChatSidebarItem[] = []
    if (raw) {
      try {
        list = JSON.parse(raw)
      } catch {
        list = []
      }
    }

    // If there's a current chat stored separately, ensure it's included
    const curId = window.localStorage.getItem('pb-current-chat-id')
    const curTitle = window.localStorage.getItem('pb-current-chat-title')
    if (curId && curTitle && !list.find((c) => c.id === curId)) {
      list.unshift({ id: curId, title: curTitle, createdAt: new Date().toISOString() })
    }

    setItems(list)

    // Listen for chat updates
    const handleChatsUpdated = () => {
      const raw = window.localStorage.getItem(CHATS_KEY)
      if (raw) {
        try {
          setItems(JSON.parse(raw))
        } catch {}
      }
    }
    window.addEventListener('pb-chats-updated', handleChatsUpdated)
    return () => window.removeEventListener('pb-chats-updated', handleChatsUpdated)
  }, [])

  const persist = (list: ChatSidebarItem[]) => {
    setItems(list)
    if (typeof window === 'undefined') return
    window.localStorage.setItem(CHATS_KEY, JSON.stringify(list))
  }

  const handleNew = () => {
    if (typeof window === 'undefined') return
    
    // Save current chat if there is one
    const currentChatId = window.localStorage.getItem('pb-current-chat-id')
    if (currentChatId) {
      const raw = window.localStorage.getItem(CHATS_KEY)
      if (raw) {
        try {
          const list = JSON.parse(raw) as Array<any>
          const index = list.findIndex((c) => c.id === currentChatId)
          if (index !== -1) {
            const messages = window.localStorage.getItem('pb-current-chat')
            const parsedMessages = messages ? JSON.parse(messages) : []
            list[index].messages = parsedMessages
            window.localStorage.setItem(CHATS_KEY, JSON.stringify(list))
          }
        } catch {}
      }
    }

    const id = `chat-${Date.now()}`
    const newChat: ChatSidebarItem = { id, title: 'New chat', createdAt: new Date().toISOString() }
    const next = [newChat, ...items]
    persist(next)
    window.localStorage.setItem('pb-current-chat', JSON.stringify([]))
    window.localStorage.setItem('pb-current-chat-id', id)
    window.localStorage.setItem('pb-current-chat-title', newChat.title)
    // Notify chat area
    window.dispatchEvent(new CustomEvent('pb-chat-changed'))
    router.push(`/?chat=${id}`)
  }

  const handleLoad = (chat: ChatSidebarItem) => {
    console.log('Loading chat:', chat.id, chat.title)
    if (typeof window === 'undefined') return
    const raw = window.localStorage.getItem(CHATS_KEY)
    if (!raw) return
    try {
      const list = JSON.parse(raw) as Array<any>
      const found = list.find((c) => c.id === chat.id)
      if (found) {
        // Load messages from chat object
        const messages = found.messages || []
        console.log('Found chat with messages:', messages.length)
        window.localStorage.setItem('pb-current-chat', JSON.stringify(messages))
        window.localStorage.setItem('pb-current-chat-id', chat.id)
        window.localStorage.setItem('pb-current-chat-title', chat.title)
        window.dispatchEvent(new CustomEvent('pb-chat-changed'))
        
        // Redirect to chat page with ID
        router.push(`/?chat=${chat.id}`)
      }
    } catch {
      console.error('Failed to load chat:', chat.id)
    }
  }

  const handleDelete = (id: string) => {
    console.log('Deleting chat:', id)
    const next = items.filter((c) => c.id !== id)
    persist(next)
    if (typeof window !== 'undefined') {
      const cur = window.localStorage.getItem('pb-current-chat-id')
      if (cur === id) {
        console.log('Deleted current chat, clearing state')
        window.localStorage.removeItem('pb-current-chat')
        window.localStorage.removeItem('pb-current-chat-id')
        window.localStorage.removeItem('pb-current-chat-title')
        window.dispatchEvent(new CustomEvent('pb-chat-changed'))
        router.push('/')
      }
    }
  }

  return (
    <aside className="hidden md:flex w-80 flex-col border-r border-slate-700 bg-gradient-to-b from-slate-950 to-slate-900">
      <div className="px-4 pt-4 pb-4 border-b border-slate-700/50">
        <button
          type="button"
          onClick={handleNew}
          className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-sm font-semibold py-3 transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-emerald-500/30 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          New chat
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-2">
        {items.length === 0 && (
          <div className="px-4 py-8 text-center">
            <p className="text-xs text-slate-500">No chats yet</p>
            <p className="text-xs text-slate-600 mt-2">Start a new chat to begin</p>
          </div>
        )}
        {items.map((item) => (
          <div
            key={item.id}
            className="group flex items-center gap-2 rounded-lg hover:bg-slate-800/50 transition-colors duration-150"
          >
            <button
              onClick={() => handleLoad(item)}
              type="button"
              className="flex-1 text-left rounded-lg px-4 py-3 bg-slate-800/30 hover:bg-slate-700/50 text-slate-100 transition-all duration-150"
            >
              <div className="truncate font-medium text-sm leading-tight">{item.title}</div>
              <div className="text-[11px] text-slate-500 mt-1">
                {new Date(item.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </button>
            <button
              onClick={() => handleDelete(item.id)}
              className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-150"
              title="Delete chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
      <div className="px-4 pb-4 pt-3 border-t border-slate-700/50">
        <p className="text-xs text-slate-600 text-center leading-relaxed">
          Local chats • Persistent across sessions
        </p>
      </div>
    </aside>
  )
}
