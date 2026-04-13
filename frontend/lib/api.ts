import axios, { AxiosInstance, AxiosError } from 'axios'

interface ApiErrorResponse {
  status: number
  message: string
  code?: string
}

class ApiClient {
  private client: AxiosInstance
  private baseURL: string

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001'
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    this.client.interceptors.request.use((config) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    })

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiErrorResponse>) => {
        if (error.response?.status === 401) {
          typeof window !== 'undefined' && localStorage.removeItem('token')
          typeof window !== 'undefined' && (window.location.href = '/login')
        }
        return Promise.reject(error)
      }
    )
  }

  async get<T>(url: string, config = {}) {
    return this.client.get<T>(url, config)
  }

  async post<T>(url: string, data?: any, config = {}) {
    return this.client.post<T>(url, data, config)
  }

  async put<T>(url: string, data?: any, config = {}) {
    return this.client.put<T>(url, data, config)
  }

  async patch<T>(url: string, data?: any, config = {}) {
    return this.client.patch<T>(url, data, config)
  }

  async delete<T>(url: string, config = {}) {
    return this.client.delete<T>(url, config)
  }
}

export const apiClient = new ApiClient()
