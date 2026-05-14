import { create } from 'zustand'

export const useAuthStore = create((set, get) => ({
  user:  JSON.parse(localStorage.getItem('ll_user') || 'null'),
  token: localStorage.getItem('ll_token') || null,
  loading: false,

  setAuth: (user, token) => {
    localStorage.setItem('ll_token', token)
    localStorage.setItem('ll_user', JSON.stringify(user))
    set({ user, token })
  },

  updateUser: (updates) => {
    const user = { ...get().user, ...updates }
    localStorage.setItem('ll_user', JSON.stringify(user))
    set({ user })
  },

  logout: () => {
    localStorage.removeItem('ll_token')
    localStorage.removeItem('ll_user')
    set({ user: null, token: null })
  },

  isAuthenticated: () => !!get().token && !!get().user,
}))

// ── Theme store ───────────────────────────────────────────
export const useThemeStore = create((set, get) => ({
  theme: localStorage.getItem('ll_theme') || 'dark',

  setTheme: (theme) => {
    localStorage.setItem('ll_theme', theme)
    document.documentElement.setAttribute('data-theme', theme)
    set({ theme })
  },

  toggle: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark'
    get().setTheme(next)
  },

  init: () => {
    const t = localStorage.getItem('ll_theme') || 'dark'
    document.documentElement.setAttribute('data-theme', t)
    set({ theme: t })
  },
}))
