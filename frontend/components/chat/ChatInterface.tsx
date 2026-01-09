"use client"

import { useEffect, useRef, useState } from "react"
import Image from 'next/image'
import { sendChatMessage, Message } from "@/lib/api/client"
import ChatInput from "./ChatInput"
import ChatMessage from './ChatMessage'

function ChatBubble({ message }: { message: Message }) {
  const isUser = message.role === "user"

  if (isUser) {
    // User message: bubble on the right without avatar
    return (
      <div className="flex w-full justify-end">
        <div className="max-w-[70%] px-4 py-3 rounded-lg mb-3 bg-emerald-600 text-white whitespace-pre-wrap">
          {message.content}
        </div>
      </div>
    )
  }

  // Assistant message: avatar on the left, bubble on the right
  return (
    <div className="flex w-full">
      <div className="flex-shrink-0">
        <div className="w-9 h-9 rounded-full overflow-hidden shadow-lg">  
          <Image src="/New-Project.png" alt="Bot" width={36} height={36} className="object-cover" />
        </div>
      </div>
      <div className="ml-3 max-w-[70%] px-4 py-3 rounded-lg mb-3 bg-slate-800 text-slate-100 whitespace-pre-wrap">
        {message.content}
      </div>
    </div>
  )
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [currentChatId, setCurrentChatId] = useState<string | null>(null)
  const [currentTitle, setCurrentTitle] = useState<string>("New Chat")
  const listRef = useRef<HTMLDivElement | null>(null)

  // Load current chat from URL or create new
  useEffect(() => {
    const loadChat = () => {
      if (typeof window === "undefined") return
      
      const urlParams = new URLSearchParams(window.location.search)
      const chatId = urlParams.get('chat')
      
      console.log('Loading chat from URL:', chatId)
      
      if (chatId) {
        // Load from localStorage
        const raw = window.localStorage.getItem('pb-chats')
        if (raw) {
          try {
            const list = JSON.parse(raw) as Array<any>
            const found = list.find((c: any) => c.id === chatId)
            if (found) {
              console.log('Found chat in localStorage:', found)
              setCurrentChatId(found.id)
              setCurrentTitle(found.title)
              setMessages(found.messages || [])
              
              // Set current chat in localStorage
              window.localStorage.setItem('pb-current-chat-id', found.id)
              window.localStorage.setItem('pb-current-chat-title', found.title)
              window.localStorage.setItem('pb-current-chat', JSON.stringify(found.messages || []))
            } else {
              console.log('Chat not found in localStorage:', chatId)
              setMessages([])
              setCurrentChatId(null)
              setCurrentTitle("New Chat")
            }
          } catch (error) {
            console.error('Failed to load chat from localStorage:', error)
            setMessages([])
            setCurrentChatId(null)
          }
        } else {
          setMessages([])
          setCurrentChatId(null)
          setCurrentTitle("New Chat")
        }
      } else {
        // Start new chat
        console.log('No chat ID in URL, starting new chat')
        setMessages([])
        setCurrentChatId(null)
        setCurrentTitle("New Chat")
      }
    }
    
    loadChat()
  }, [])

  // React to sidebar load/new/delete
  useEffect(() => {
    if (typeof window === "undefined") return

    const handleChatChanged = () => {
      try {
        const chatId = window.localStorage.getItem('pb-current-chat-id')
        const title = window.localStorage.getItem('pb-current-chat-title') || 'New Chat'
        const rawMessages = window.localStorage.getItem('pb-current-chat')
        const parsedMessages = rawMessages ? (JSON.parse(rawMessages) as Message[]) : []

        setCurrentChatId(chatId)
        setCurrentTitle(title)
        setMessages(Array.isArray(parsedMessages) ? parsedMessages : [])
      } catch {
        setCurrentChatId(null)
        setCurrentTitle('New Chat')
        setMessages([])
      }
    }

    const handlePopState = () => {
      // URL changed (back/forward) -> reload from URL
      const urlParams = new URLSearchParams(window.location.search)
      const urlChatId = urlParams.get('chat')
      if (!urlChatId) {
        window.localStorage.removeItem('pb-current-chat')
        window.localStorage.removeItem('pb-current-chat-id')
        window.localStorage.removeItem('pb-current-chat-title')
        handleChatChanged()
        return
      }

      const raw = window.localStorage.getItem('pb-chats')
      if (!raw) return
      try {
        const list = JSON.parse(raw) as Array<any>
        const found = list.find((c: any) => c.id === urlChatId)
        if (!found) return
        window.localStorage.setItem('pb-current-chat-id', found.id)
        window.localStorage.setItem('pb-current-chat-title', found.title)
        window.localStorage.setItem('pb-current-chat', JSON.stringify(found.messages || []))
        handleChatChanged()
      } catch {
        // ignore
      }
    }

    window.addEventListener('pb-chat-changed', handleChatChanged)
    window.addEventListener('popstate', handlePopState)
    return () => {
      window.removeEventListener('pb-chat-changed', handleChatChanged)
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  // Auto-save chat when messages change
  useEffect(() => {
    if (messages.length > 0 && currentChatId) {
      // Save to localStorage for sidebar to pick up
      const raw = window.localStorage.getItem('pb-chats')
      if (raw) {
        try {
          const list = JSON.parse(raw) as Array<any>
          const chatIndex = list.findIndex((c: any) => c.id === currentChatId)
          if (chatIndex !== -1) {
            list[chatIndex].messages = messages
            window.localStorage.setItem('pb-chats', JSON.stringify(list))
            window.dispatchEvent(new CustomEvent('pb-chats-updated'))
          }
        } catch {}
      }
    }
  }, [messages, currentChatId])

  // Scroll to bottom when messages change
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [messages])

  // Auto-create chat and save first message
  const handleSend = async (text: string) => {
    if (!text.trim()) return
    
    console.log('=== HANDLE SEND CALLED ===')
    console.log('Text:', text)
    console.log('Current messages:', messages)
    console.log('Current chat ID:', currentChatId)
    
    // Create user message first
    const userMsg: Message = { role: "user", content: text }
    const nextMessages = [...messages, userMsg]
    setMessages(nextMessages)
    
    // Create new chat if this is the first message
    let chatId = currentChatId
    let title = currentTitle

    // Always ensure we have a chatId before sending
    if (!chatId) {
      const titlePreview = text.length > 50 ? text.substring(0, 50) + '...' : text
      console.log('Creating new chat with title:', titlePreview)
      
      // Save to localStorage for sidebar to pick up
      if (typeof window !== 'undefined') {
        const newChatId = `chat-${Date.now()}`
        const newChat = {
          id: newChatId,
          title: titlePreview,
          createdAt: new Date().toISOString(),
          messages: nextMessages
        }
        
        const existingChats = JSON.parse(window.localStorage.getItem('pb-chats') || '[]')
        existingChats.unshift(newChat)
        window.localStorage.setItem('pb-chats', JSON.stringify(existingChats))
        window.localStorage.setItem('pb-current-chat-id', newChatId)
        window.localStorage.setItem('pb-current-chat-title', titlePreview)
        window.localStorage.setItem('pb-current-chat', JSON.stringify(nextMessages))
        
        // Notify sidebar
        window.dispatchEvent(new CustomEvent('pb-chats-updated'))
        window.dispatchEvent(new CustomEvent('pb-chat-changed'))
        
        chatId = newChatId
        title = titlePreview
        setCurrentChatId(chatId)
        setCurrentTitle(title)
        
        // Update URL
        const newUrl = `${window.location.pathname}?chat=${chatId}`
        window.history.replaceState({}, '', newUrl)
        
        console.log('Chat created and saved to localStorage')
      }
    }

    // Persist the user message immediately so sidebar + reload stays consistent
    if (typeof window !== 'undefined' && chatId) {
      try {
        window.localStorage.setItem('pb-current-chat-id', chatId)
        window.localStorage.setItem('pb-current-chat-title', title)
        window.localStorage.setItem('pb-current-chat', JSON.stringify(nextMessages))

        const rawChats = window.localStorage.getItem('pb-chats')
        if (rawChats) {
          const list = JSON.parse(rawChats) as Array<any>
          const idx = list.findIndex((c: any) => c.id === chatId)
          if (idx !== -1) {
            list[idx].messages = nextMessages
            list[idx].title = title
            window.localStorage.setItem('pb-chats', JSON.stringify(list))
            window.dispatchEvent(new CustomEvent('pb-chats-updated'))
          }
        }
      } catch {
        // ignore
      }
    }

    setIsLoading(true)
    try {
      console.log('Sending to AI with messages:', nextMessages)
      const resp = await sendChatMessage(nextMessages)
      const assistantMsg: Message = { role: 'assistant', content: resp.message }
      const finalMessages = [...nextMessages, assistantMsg]
      setMessages(finalMessages)
      
      // Save to localStorage
      if (typeof window !== 'undefined' && chatId) {
        window.localStorage.setItem('pb-current-chat', JSON.stringify(finalMessages))
        
        // Update in chats list
        const existingChats = JSON.parse(window.localStorage.getItem('pb-chats') || '[]')
        const chatIndex = existingChats.findIndex((c: any) => c.id === chatId)
        if (chatIndex !== -1) {
          existingChats[chatIndex].messages = finalMessages
          existingChats[chatIndex].title = title
          window.localStorage.setItem('pb-chats', JSON.stringify(existingChats))
          window.dispatchEvent(new CustomEvent('pb-chats-updated'))
        }
        
        console.log('Chat saved to localStorage')
      }
    } catch (err) {
      console.error('Chat error:', err)
      const errMsg: Message = { role: "assistant", content: "Error: failed to get response from server." }
      setMessages((m) => [...m, errMsg])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800">
      <div ref={listRef} className="flex-1 overflow-auto p-4 sm:p-8 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center">
            <div className="max-w-2xl mx-auto text-center mb-12">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg overflow-hidden">
                <Image src="/New-Project.png" alt="Packet Breaker" width={64} height={64} className="w-full h-full object-cover" />
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 leading-tight">
                What can I help you with?
              </h1>
              <p className="text-lg text-slate-400 mb-10">
                Ask me anything – from building apps and writing code to exploring ideas. I'm here to help.
              </p>
            </div>
            <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4 w-full px-4">
              <button
                onClick={() => handleSend('Create a website for me using React')}
                className="p-5 rounded-xl border border-slate-700 bg-slate-800/40 hover:bg-slate-700/50 text-left text-white transition-all duration-200 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 active:scale-95"
              >
                <div className="font-semibold text-lg mb-1">Create a website</div>
                <div className="text-sm text-slate-400">Help me build a React component</div>
              </button>
              <button
                onClick={() => handleSend('Write a Python script for me to accomplish a task')}
                className="p-5 rounded-xl border border-slate-700 bg-slate-800/40 hover:bg-slate-700/50 text-left text-white transition-all duration-200 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 active:scale-95"
              >
                <div className="font-semibold text-lg mb-1">Write a script</div>
                <div className="text-sm text-slate-400">Generate Python code for a task</div>
              </button>
              <button
                onClick={() => handleSend('Help me debug this code')}
                className="p-5 rounded-xl border border-slate-700 bg-slate-800/40 hover:bg-slate-700/50 text-left text-white transition-all duration-200 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 active:scale-95"
              >
                <div className="font-semibold text-lg mb-1">Debug code</div>
                <div className="text-sm text-slate-400">Help me fix an error in my code</div>
              </button>
              <button
                onClick={() => handleSend('Explain programming concepts to me')}
                className="p-5 rounded-xl border border-slate-700 bg-slate-800/40 hover:bg-slate-700/50 text-left text-white transition-all duration-200 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 active:scale-95"
              >
                <div className="font-semibold text-lg mb-1">Explain concepts</div>
                <div className="text-sm text-slate-400">Break down topics I don't understand</div>
              </button>
            </div>
          </div>
        ) : (
          <>
            {messages.map((m, i) =>
              m.role === 'assistant' ? (
                <div key={i}>
                  <ChatMessage message={m} />
                </div>
              ) : (
                <div key={i}>
                  <ChatBubble message={m} />
                </div>
              )
            )}
            {isLoading && (
              <div className="flex w-full">
                <div className="flex-shrink-0">
                  <div className="w-9 h-9 rounded-full overflow-hidden shadow-lg">
                    <Image src="/New-Project.png" alt="Bot" width={36} height={36} className="object-cover" />
                  </div>
                </div>
                <div className="ml-3 max-w-[70%] px-4 py-3 rounded-lg mb-3 bg-slate-800 text-slate-100">
                  <div className="flex items-center gap-1">
                    <span className="animate-bounce" style={{ animationDelay: '0s' }}>.</span>
                    <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>.</span>
                    <span className="animate-bounce" style={{ animationDelay: '0.4s' }}>.</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <ChatInput onSend={handleSend} disabled={isLoading} />
    </div>
  )
}



