'use client'

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { api, setTokens, clearTokens, USER_KEY, getToken } from '@/lib/api'
import type { User, AuthTokens } from '@/types'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {},
  logout: () => {},
  isAuthenticated: false,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]       = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Rehydrate user from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(USER_KEY)
    const token  = getToken()
    if (stored && token) {
      try { setUser(JSON.parse(stored)) } catch {}
    }
    setLoading(false)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.auth.login({ email, password })
    const data: AuthTokens = res.data
    setTokens(data.accessToken, data.refreshToken)
    const u: User = { userId: data.userId, email: data.email, name: data.name, role: data.role }
    localStorage.setItem(USER_KEY, JSON.stringify(u))
    setUser(u)

    // Role-based redirect
    if (data.role === 'DOCTOR') router.push('/doctor/dashboard')
    else if (data.role === 'ADMIN') router.push('/admin')
    else router.push('/doctors')
  }, [router])

  const logout = useCallback(() => {
    api.auth.logout().catch(() => {})
    clearTokens()
    setUser(null)
    router.push('/login')
  }, [router])

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
