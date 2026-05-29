"use client"

import { createContext, useContext, ReactNode, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getApiBaseUrl } from '@/lib/api-config'

export type User = {
  id: string
  email: string
  name?: string
  token?: string
}

type UpdateProfileData = {
  name?: string
  email?: string
}

type AuthContextType = {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  register: (email: string, password: string, name?: string) => Promise<void>
  updateProfile: (data: UpdateProfileData) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  // Check if user is logged in on initial load
  useEffect(() => {
    const storedUser = typeof window !== 'undefined' ? localStorage.getItem('user') : null
    const storedToken = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    if (storedToken) {
      setToken(storedToken)
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    try {
      // Use dynamic API URL based on current hostname
      const apiUrl = getApiBaseUrl()
      
      const response = await fetch(`${apiUrl}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        throw new Error(`Login failed: ${response.status}`)
      }

      const data = await response.json()
      const { user, token } = data
      
      setUser(user)
      setToken(token)
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(user))
        localStorage.setItem('token', token)
      }
      
      return Promise.resolve()
    } catch (error) {
      console.error('Login error:', error)
      return Promise.reject(error)
    }
  }

  const register = async (email: string, password: string, name?: string) => {
    try {
      const apiUrl = getApiBaseUrl()
      const response = await fetch(`${apiUrl}/api/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, name }),
      })

      if (!response.ok) {
        throw new Error('Registration failed')
      }

      const data = await response.json()
      return Promise.resolve(data)
    } catch (error) {
      console.error('Registration error:', error)
      return Promise.reject(error)
    }
  }

  const updateProfile = async (data: UpdateProfileData) => {
    if (!user) return Promise.reject('No user logged in')
    
    try {
      const apiUrl = getApiBaseUrl()
      
      // Check if backend is reachable
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout
      
      const response = await fetch(`${apiUrl}/api/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data),
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        // Handle 401 - token expired or invalid
        if (response.status === 401) {
          // Clear auth and redirect to login
          setUser(null)
          setToken(null)
          if (typeof window !== 'undefined') {
            localStorage.removeItem('user')
            localStorage.removeItem('token')
          }
          router.push('/login')
          throw new Error('Session expired. Please log in again.')
        }
        throw new Error(errorData?.error || `Update profile failed: ${response.status}`)
      }

      const updatedUser = await response.json()
      setUser(updatedUser)
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(updatedUser))
      }
      return Promise.resolve(updatedUser)
    } catch (error: any) {
      console.error('Update profile error:', error)
      
      // Provide specific error messages
      if (error.name === 'AbortError') {
        return Promise.reject('Request timed out. Please check if the backend server is running.')
      }
      if (error.message?.includes('Failed to fetch')) {
        return Promise.reject('Cannot connect to backend server. Please ensure the Flask server is running on port 5000.')
      }
      
      return Promise.reject(error.message || 'Failed to update profile')
    }
  }

  const logout = async () => {
    try {
      // Call logout API to log the activity
      if (token) {
        const apiUrl = getApiBaseUrl()
        await fetch(`${apiUrl}/api/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        })
      }
    } catch (error) {
      console.error('Logout API error:', error)
    } finally {
      // Always clear local state regardless of API call success
      setUser(null)
      setToken(null)
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user')
        localStorage.removeItem('token')
      }
      router.push('/login')
    }
  }

  const value = {
    user,
    token,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    register,
    updateProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
