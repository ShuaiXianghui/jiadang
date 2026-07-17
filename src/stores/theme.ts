import { create } from 'zustand'
import { getSettings, updateSettings } from '@/lib/db'

type Theme = 'light' | 'dark' | 'system'

interface ThemeState {
  theme: Theme
  resolved: 'light' | 'dark'
  init: () => Promise<void>
  setTheme: (theme: Theme) => Promise<void>
}

function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return theme
}

function applyTheme(resolved: 'light' | 'dark') {
  document.documentElement.classList.toggle('dark', resolved === 'dark')
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: 'system',
  resolved: 'light',
  init: async () => {
    const settings = await getSettings()
    const resolved = resolveTheme(settings.theme)
    applyTheme(resolved)
    set({ theme: settings.theme, resolved })

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (get().theme === 'system') {
        const next = resolveTheme('system')
        applyTheme(next)
        set({ resolved: next })
      }
    })
  },
  setTheme: async (theme) => {
    const resolved = resolveTheme(theme)
    applyTheme(resolved)
    set({ theme, resolved })
    await updateSettings({ theme })
  },
}))
