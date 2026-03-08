import axios from 'axios'
import { useAuthStore } from '~/stores/auth'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const authStore = useAuthStore()
  const router = useRouter()

  const api = axios.create({
    baseURL: `${config.public.apiBase}/api/v1`,
    timeout: 10000,
    headers: { 'Content-Type': 'application/json' },
  })

  api.interceptors.request.use((cfg) => {
    if (authStore.token) {
      cfg.headers.Authorization = `Bearer ${authStore.token}`
    }
    return cfg
  })

  api.interceptors.response.use(
    (res) => res,
    async (error) => {
      if (error.response?.status === 401) {
        authStore.logout()
        await router.push('/login')
      }
      return Promise.reject(error)
    }
  )

  return { provide: { api } }
})