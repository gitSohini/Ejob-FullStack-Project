import { createContext, useContext, useState, useCallback } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const u = localStorage.getItem('user')
    return u ? JSON.parse(u) : null
  })
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  const login = (userData, tokenData) => {
    setCurrentUser(userData)
    setToken(tokenData)
    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('token', tokenData)
  }

  const logout = () => {
    setCurrentUser(null)
    setToken(null)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
  }

  // Refresh user plan from server (called after subscribing)
  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get('/plans/current')
      if (res.data?.current_plan) {
        const updated = { ...currentUser, plan: res.data.current_plan }
        setCurrentUser(updated)
        localStorage.setItem('user', JSON.stringify(updated))
      }
    } catch {}
  }, [currentUser])

  // Update plan locally without a server call
  const updatePlan = useCallback((newPlan) => {
    const updated = { ...currentUser, plan: newPlan }
    setCurrentUser(updated)
    localStorage.setItem('user', JSON.stringify(updated))
  }, [currentUser])

  const isAdmin = currentUser?.role === 'admin'
  const currentPlan = currentUser?.plan || 'free'

  return (
    <AuthContext.Provider value={{
      user: currentUser,
      token,
      login,
      logout,
      isLoggedIn: !!token,
      isAdmin,
      currentPlan,
      refreshUser,
      updatePlan,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
