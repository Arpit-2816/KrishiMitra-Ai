import React, {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react'

import axios from 'axios'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider'
    )
  }

  return context
}

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null)

  const [token, setToken] = useState(
    localStorage.getItem('token')
  )

  const [loading, setLoading] = useState(true)

  useEffect(() => {

    if (token) {

      axios.defaults.headers.common[
        'Authorization'
      ] = `Bearer ${token}`

      verifyToken()

    } else {
      setLoading(false)
    }

  }, [token])

  const verifyToken = async () => {

    try {

      const response = await axios.get(
        '/api/auth/me'
      )

      if (response.data.success) {

        setUser(
          response.data.data.user
        )

      }

    } catch (error) {

      console.error(
        'Token verification failed:',
        error
      )

      localStorage.removeItem('token')

      setToken(null)

      setUser(null)

    } finally {

      setLoading(false)

    }
  }

  const login = async (
    phone_no,
    password
  ) => {

    try {

      const response = await axios.post(
        '/api/auth/login',
        {
          phone_no,
          password
        }
      )

      if (response.data.success) {

        const newToken =
          response.data.data.token

        const userData =
          response.data.data.user

        setToken(newToken)

        setUser(userData)

        localStorage.setItem(
          'token',
          newToken
        )

        axios.defaults.headers.common[
          'Authorization'
        ] = `Bearer ${newToken}`

        return {
          success: true
        }

      }

      return {
        success: false,
        message: response.data.message
      }

    } catch (error) {

      return {
        success: false,
        message:
          error.response?.data?.message ||
          'Login failed'
      }

    }
  }

  const signup = async (
    name,
    phone_no,
    password,
    state,
    district,
    ward
  ) => {

    try {

      const response = await axios.post(
        '/api/auth/register',
        {
          name,
          phone_no,
          password,
          state,
          district,
          ward
        }
      )

      if (response.data.success) {

        const newToken =
          response.data.data.token

        const userData =
          response.data.data.user

        setToken(newToken)

        setUser(userData)

        localStorage.setItem(
          'token',
          newToken
        )

        axios.defaults.headers.common[
          'Authorization'
        ] = `Bearer ${newToken}`

        return {
          success: true
        }

      }

      return {
        success: false,
        message: response.data.message
      }

    } catch (error) {

      return {
        success: false,
        message:
          error.response?.data?.message ||
          'Registration failed'
      }

    }
  }

  const logout = () => {

    setUser(null)

    setToken(null)

    localStorage.removeItem('token')

    delete axios.defaults.headers.common[
      'Authorization'
    ]
  }

  const value = {
    user,
    token,
    login,
    signup,
    logout,
    loading
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}