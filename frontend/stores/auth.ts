import { defineStore } from 'pinia'
import type { User } from '~/types'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    token: null as string | null,
  }),

  getters: {
    isLoggedIn: (state) => !!state.token && !!state.user,
    isAdmin: (state) => state.user?.role === 'admin',
    isManager: (state) => state.user?.role === 'admin' || state.user?.role === 'manager',
  },

  actions: {
    setAuth(user: User, token: string) {
      this.user = user
      this.token = token
      if (import.meta.client) {
        localStorage.setItem('wms_token', token)
        localStorage.setItem('wms_user', JSON.stringify(user))
      }
    },

    logout() {
      this.user = null
      this.token = null
      if (import.meta.client) {
        localStorage.removeItem('wms_token')
        localStorage.removeItem('wms_user')
      }
    },

    initFromStorage() {
      if (import.meta.client) {
        const token = localStorage.getItem('wms_token')
        const userStr = localStorage.getItem('wms_user')
        if (token && userStr) {
          try {
            this.token = token
            this.user = JSON.parse(userStr)
          } catch {
            this.logout()
          }
        }
      }
    },
  },
})