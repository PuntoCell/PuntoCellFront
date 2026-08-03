import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { logoutUsuario } from '../services/api'

const STORAGE_KEY = 'pc_usuario'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  // 🚀 MOCK: Creamos el usuario genérico administrador
  const mockAdmin = {
    Id: 999,
    Nombre: 'Simón',
    Apellido: 'Admin',
    Email: 'admin@puntocell.com',
    rol: 1, // El rol 1 nos permite pasar las validaciones de AdminRoute
    EsCliente: false
  };

  // Inicializamos el estado directamente con el usuario mockeado
  const [usuario, setUsuario] = useState(mockAdmin)
  const [loading, setLoading] = useState(false) // false para que renderice de inmediato
  const navigate = useNavigate()

  useEffect(() => {
    // 🚀 MOCK: Forzamos el guardado en localStorage por si algún componente lo busca ahí
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockAdmin))
  }, [])

  const login = (userData) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData))
    setUsuario(userData)
  }

  const cerrarSesion = async () => {
    try {
      await logoutUsuario()
    } catch {
      // Si falla la llamada, igual limpiamos la sesión local
    } finally {
      localStorage.removeItem(STORAGE_KEY)
      setUsuario(null)
      navigate('/login')
    }
  }

  return (
    <AuthContext.Provider value={{ usuario, loading, login, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

/* CODIGO ORIGINAL

import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { logoutUsuario } from '../services/api'

const STORAGE_KEY = 'pc_usuario'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  // Restaura el perfil desde localStorage (la cookie httpOnly se maneja sola)
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) setUsuario(JSON.parse(stored))
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
    setLoading(false)
  }, [])

  const login = (userData) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData))
    setUsuario(userData)
  }

  const cerrarSesion = async () => {
    try {
      await logoutUsuario()
    } catch {
      // Si falla la llamada, igual limpiamos la sesión local
    } finally {
      localStorage.removeItem(STORAGE_KEY)
      setUsuario(null)
      navigate('/login')
    }
  }

  return (
    <AuthContext.Provider value={{ usuario, loading, login, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
*/