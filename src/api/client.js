import axios from 'axios'

export const ACCESS_TOKEN_KEY = 'reverde.access'
export const REFRESH_TOKEN_KEY = 'reverde.refresh'
export const LOGOUT_EVENT = 'reverde:logout'

// Por padrão a API é servida na mesma origem (proxy do Vite em dev): funciona igual no
// computador e no celular pela rede, sem CORS nem IP fixo no código.
export const API_URL = import.meta.env.VITE_API_URL || '/api'

export const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
})

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

export function setTokens({ access, refresh }) {
  if (access) localStorage.setItem(ACCESS_TOKEN_KEY, access)
  if (refresh) localStorage.setItem(REFRESH_TOKEN_KEY, refresh)
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

function notifyLogout() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(LOGOUT_EVENT))
  }
}

function isAuthRequest(url = '') {
  return /\/auth\/(token|register)\/?$/.test(url)
}

api.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token && !config.skipAuth && !isAuthRequest(config.url)) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let refreshPromise = null

export function refreshAccessToken() {
  const refresh = getRefreshToken()
  if (!refresh) {
    return Promise.reject(new Error('Sessão expirada.'))
  }

  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${API_URL}/auth/token/refresh/`, { refresh }, { timeout: 20000 })
      .then(({ data }) => {
        setTokens({ access: data.access, refresh: data.refresh })
        return data.access
      })
      .catch((error) => {
        clearTokens()
        notifyLogout()
        throw error
      })
      .finally(() => {
        refreshPromise = null
      })
  }

  return refreshPromise
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const status = error.response?.status

    if (
      status !== 401 ||
      !original ||
      original._retry ||
      original.skipAuth ||
      isAuthRequest(original.url) ||
      !getRefreshToken()
    ) {
      return Promise.reject(error)
    }

    original._retry = true
    try {
      const access = await refreshAccessToken()
      original.headers = original.headers || {}
      original.headers.Authorization = `Bearer ${access}`
      return api(original)
    } catch {
      return Promise.reject(error)
    }
  },
)
