import { createContext, useEffect, useState, type ReactNode } from 'react'

type User = {
  id: number
  name: string
}

type AuthContextType = {
  user: User | null
  login: (name: string) => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const savedUser = localStorage.getItem('user')

    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser) as User)
      } catch {
        localStorage.removeItem('user')
      }
    }
  }, [])

  function login(name: string) {
    const newUser = { id: Date.now(), name }
    setUser(newUser)
    localStorage.setItem('user', JSON.stringify(newUser))
  }

  function logout() {
    setUser(null)
    localStorage.removeItem('user')
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
