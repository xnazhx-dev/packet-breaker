const API_BASE = 'http://localhost:8000'

export interface Message {
  role: string
  content: string
}

export interface Chat {
  id: string
  title: string
  messages: Message[]
  created_at: string
  updated_at: string
}

export interface ChatResponse {
  message: string
  role: string
}

// Auth functions
export async function signup(email: string, password: string): Promise<{message: string, email: string}> {
  const response = await fetch(`${API_BASE}/api/v1/auth/signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Signup failed')
  }

  return response.json()
}

export async function verifySignup(email: string, code: string): Promise<{message: string, verified: boolean}> {
  const response = await fetch(`${API_BASE}/api/v1/auth/verify-signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, code }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Verification failed')
  }

  return response.json()
}

export async function login(email: string, password: string): Promise<{message: string, email: string}> {
  const response = await fetch(`${API_BASE}/api/v1/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Login failed')
  }

  return response.json()
}

export async function verifyLogin(email: string, code: string): Promise<{message: string, token: string, email: string}> {
  const response = await fetch(`${API_BASE}/api/v1/auth/verify-login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, code }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Verification failed')
  }

  return response.json()
}

// Chat functions
export async function sendChatMessage(messages: Message[]): Promise<ChatResponse> {
  const token = typeof window !== 'undefined' ? window.localStorage.getItem('pb-auth-token') : null
  
  console.log('=== SENDING CHAT MESSAGE ===')
  console.log('Messages:', messages)
  console.log('Token:', token)
  console.log('API URL:', `${API_BASE}/api/v1/chat`)
  
  const response = await fetch(`${API_BASE}/api/v1/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    },
    body: JSON.stringify({ messages }),
  })

  console.log('Response status:', response.status)
  console.log('Response headers:', response.headers)

  if (!response.ok) {
    const error = await response.json()
    console.error('Chat error:', error)
    throw new Error(error.detail || 'Chat failed')
  }

  const result = await response.json()
  console.log('Chat response:', result)
  console.log('=== END CHAT MESSAGE ===')
  return result
}

export async function saveChat(chatId: string | null, title: string | null, messages: Message[]): Promise<{chat_id: string, message: string}> {
  const token = typeof window !== 'undefined' ? window.localStorage.getItem('pb-auth-token') : null
  
  console.log('Saving chat:', { chatId, title, messages: messages.length, token })
  
  const response = await fetch(`${API_BASE}/api/v1/chat/save`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    },
    body: JSON.stringify({ chat_id: chatId, title, messages }),
  })

  console.log('Save chat response status:', response.status)

  if (!response.ok) {
    const error = await response.json()
    console.error('Save chat error:', error)
    throw new Error(error.detail || 'Save failed')
  }

  const result = await response.json()
  console.log('Save chat response:', result)
  return result
}

export async function getChats(): Promise<{chats: Chat[]}> {
  const token = typeof window !== 'undefined' ? window.localStorage.getItem('pb-auth-token') : null
  
  console.log('Loading chats with token:', token)
  
  const response = await fetch(`${API_BASE}/api/v1/chat/list`, {
    method: 'GET',
    headers: {
      ...(token && { 'Authorization': `Bearer ${token}` })
    },
  })

  console.log('Load chats response status:', response.status)

  if (!response.ok) {
    const error = await response.json()
    console.error('Load chats error:', error)
    throw new Error(error.detail || 'Failed to load chats')
  }

  const result = await response.json()
  console.log('Load chats response:', result)
  return result
}

export async function getChat(chatId: string): Promise<Chat> {
  const token = typeof window !== 'undefined' ? window.localStorage.getItem('pb-auth-token') : null
  
  console.log('Loading single chat:', { chatId, token })
  
  const response = await fetch(`${API_BASE}/api/v1/chat/${chatId}`, {
    method: 'GET',
    headers: {
      ...(token && { 'Authorization': `Bearer ${token}` })
    },
  })

  console.log('Load single chat response status:', response.status)

  if (!response.ok) {
    const error = await response.json()
    console.error('Load single chat error:', error)
    throw new Error(error.detail || 'Failed to load chat')
  }

  const result = await response.json()
  console.log('Load single chat response:', result)
  return result
}

export async function deleteChat(chatId: string): Promise<{message: string}> {
  const token = typeof window !== 'undefined' ? window.localStorage.getItem('pb-auth-token') : null
  
  console.log('Deleting chat:', { chatId, token })
  
  const response = await fetch(`${API_BASE}/api/v1/chat/${chatId}`, {
    method: 'DELETE',
    headers: {
      ...(token && { 'Authorization': `Bearer ${token}` })
    },
  })

  console.log('Delete chat response status:', response.status)

  if (!response.ok) {
    const error = await response.json()
    console.error('Delete chat error:', error)
    throw new Error(error.detail || 'Failed to delete chat')
  }

  const result = await response.json()
  console.log('Delete chat response:', result)
  return result
}
