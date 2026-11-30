import axios from 'axios'

const rawBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export const api = axios.create({
  baseURL: rawBaseUrl.replace(/\/+$/, ''),
  timeout: 60000, // generous: the hosted API can cold-start slowly
})

// Request interceptor to attach token
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// Response interceptor to handle expired tokens
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Replace axios's raw "Network Error" / timeout text with copy that is safe to show users
    if (!error.response) {
      error.message =
        error.code === 'ECONNABORTED'
          ? 'The server took too long to respond. Please try again.'
          : "Can't reach Roaster's Market right now. Check your connection and try again."
    }
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token')
        localStorage.removeItem('role')
      }
    }
    return Promise.reject(error)
  }
)