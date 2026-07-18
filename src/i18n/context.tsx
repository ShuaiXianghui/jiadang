import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { updateSettings } from '@/lib/db'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/lib/db'

export type Locale = 'zh-CN' | 'en-US'
export type Currency = 'CNY' | 'USD' | 'EUR' | 'GBP' | 'JPY'

type Messages = Record<string, string>

interface I18nContextType {
  locale: Locale
  currency: Currency
  t: (key: string, vars?: Record<string, string | number>) => string
  setLocale: (locale: Locale) => Promise<void>
  setCurrency: (currency: Currency) => Promise<void>
}

const I18nContext = createContext<I18nContextType | null>(null)

const loadedLocales = new Map<Locale, Messages>()

async function loadLocale(locale: Locale): Promise<Messages> {
  if (loadedLocales.has(locale)) return loadedLocales.get(locale)!
  const mod = await import(`./locales/${locale}.json`) as { default: Messages }
  loadedLocales.set(locale, mod.default)
  return mod.default
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const settings = useLiveQuery(() => db.settings.get('main'), [])
  const [locale, setLocaleState] = useState<Locale>('zh-CN')
  const [currency, setCurrencyState] = useState<Currency>('CNY')
  const [messages, setMessages] = useState<Messages>({})
  const initRef = useRef(false)

  useEffect(() => {
    if (initRef.current) return
    if (!settings) return
    initRef.current = true
    const loc = (settings as { language?: string }).language
    const cur = (settings as { currency?: string }).currency
    const initLocale: Locale = loc === 'en-US' ? 'en-US' : 'zh-CN'
    const initCurrency: Currency = (cur && ['CNY','USD','EUR','GBP','JPY'].includes(cur)) ? cur as Currency : 'CNY'
    setLocaleState(initLocale)
    setCurrencyState(initCurrency)
    loadLocale(initLocale).then(setMessages)
  }, [settings])

  const setLocale = useCallback(async (newLocale: Locale) => {
    setLocaleState(newLocale)
    const msgs = await loadLocale(newLocale)
    setMessages(msgs)
    await updateSettings({ language: newLocale } as Parameters<typeof updateSettings>[0])
  }, [])

  const setCurrency = useCallback(async (newCurrency: Currency) => {
    setCurrencyState(newCurrency)
    await updateSettings({ currency: newCurrency } as Parameters<typeof updateSettings>[0])
  }, [])

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      let tmpl = messages[key] ?? key
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          tmpl = tmpl.replace(`{${k}}`, String(v))
        }
      }
      return tmpl
    },
    [messages],
  )

  return (
    <I18nContext.Provider value={{ locale, currency, t, setLocale, setCurrency }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}
