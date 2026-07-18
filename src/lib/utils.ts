import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format as formatDateFns } from 'date-fns'
import { enUS, zhCN } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateId(): string {
  return crypto.randomUUID()
}

export type CurrencyCode = 'CNY' | 'USD' | 'EUR' | 'GBP' | 'JPY'
export type LocaleCode = 'zh-CN' | 'en-US'

const CURRENCY_MAP: Record<CurrencyCode, { symbol: string; locale: string }> = {
  CNY: { symbol: '¥', locale: 'zh-CN' },
  USD: { symbol: '$', locale: 'en-US' },
  EUR: { symbol: '€', locale: 'de-DE' },
  GBP: { symbol: '£', locale: 'en-GB' },
  JPY: { symbol: '¥', locale: 'ja-JP' },
}

export function formatMoney(value: number, currency: CurrencyCode = 'CNY', digits?: number): string {
  const cfg = CURRENCY_MAP[currency]
  const abs = Math.abs(value)
  const d = digits ?? (currency === 'JPY' ? 0 : 2)
  const formatted = abs.toLocaleString(cfg.locale, {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  })
  if (value < 0) return `-${cfg.symbol}${formatted}`
  return `${cfg.symbol}${formatted}`
}

export function formatDailyCost(value: number, currency: CurrencyCode = 'CNY'): string {
  const d = currency === 'JPY' ? 0 : 2
  if (Math.abs(value) < 0.01 && value !== 0) {
    return formatMoney(value, currency, 4)
  }
  return formatMoney(value, currency, d)
}

export function formatDate(iso: string, locale: LocaleCode = 'zh-CN'): string {
  const date = parseIsoDate(iso)
  const fmt = locale === 'en-US' ? 'MMM d, yyyy' : 'yyyy-MM-dd'
  const loc = locale === 'en-US' ? enUS : zhCN
  return formatDateFns(date, fmt, { locale: loc })
}

export function todayIso(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
