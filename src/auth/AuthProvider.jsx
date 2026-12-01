import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  LOGOUT_EVENT,
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from '../api/client'
import { authApi } from '../api/services'
import { AuthContext } from './context'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function bootstrap() {
      if (!getAccessToken() && !getRefreshToken()) {
        setLoading(false)
        return
      }

      try {
        const { data } = await authApi.me()
        if (active) setUser(data)
      } catch {
        clearTokens()
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    bootstrap()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    function handleLogout() {
      setUser(null)
    }
    window.addEventListener(LOGOUT_EVENT, handleLogout)
    return () => window.removeEventListener(LOGOUT_EVENT, handleLogout)
  }, [])

  const login = useCallback(async (email, password) => {
    const { data } = await authApi.login({ email, password })
    setTokens(data)
    try {
      const me = await authApi.me()
      setUser(me.data)
      return me.data
    } catch (error) {
      clearTokens()
      setUser(null)
      throw error
    }
  }, [])

  const register = useCallback(
    async (payload) => {
      await authApi.register(payload)
      return login(payload.email, payload.password)
    },
    [login],
  )

  const logout = useCallback(() => {
    clearTokens()
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    const { data } = await authApi.me()
    setUser(data)
    return data
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refreshUser }),
    [user, loading, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
