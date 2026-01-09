const API_BASE = 'http://localhost:8000'

export interface SignupResponse {
  message: string
  email: string
}

export interface VerifySignupResponse {
  message: string
  verified: boolean
}

export interface LoginResponse {
  message: string
  email: string
}

export interface VerifyLoginResponse {
  message: string
  token: string
  email: string
}

export async function signup(email: string, password: string): Promise<SignupResponse> {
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

export async function verifySignup(email: string, code: string): Promise<VerifySignupResponse> {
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

export async function login(email: string, password: string): Promise<LoginResponse> {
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

export async function verifyLogin(email: string, code: string): Promise<VerifyLoginResponse> {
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
