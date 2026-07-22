import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Download, Moon, Sun, Monitor, Upload, DownloadCloud } from 'lucide-react'
import { db, getSettings, updateSettings } from '@/lib/db'
import { downloadExport, importData } from '@/lib/export'
import { useThemeStore } from '@/stores/theme'
import { useI18n } from '@/i18n'
import type { Locale, Currency } from '@/i18n'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { cn } from '@/lib/utils'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function Settings() {
  const { theme, setTheme } = useThemeStore()
  const { t, locale, currency, setLocale, setCurrency } = useI18n()
  const itemCount = useLiveQuery(() => db.items.count(), []) ?? 0
  const [defaultDays, setDefaultDays] = useState('365')
  const [msg, setMsg] = useState('')
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('replace')
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getSettings().then((s) => setDefaultDays(String(s.defaultExpectedDays)))
  }, [])

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  async function saveDays() {
    const n = Number(defaultDays)
    if (!Number.isFinite(n) || n < 1) {
      setMsg(t('settings.invalidDays'))
      return
    }
    await updateSettings({ defaultExpectedDays: n })
    setMsg(t('settings.daysSaved'))
  }

  async function handleExport() {
    try {
      const kind = await downloadExport()
      setMsg(kind === 'zip' ? t('settings.exportedZip') : t('settings.exportedJson'))
    } catch {
      setMsg(t('settings.importFailed'))
    }
  }

  async function handleImport(file: File | undefined) {
    if (!file) return
    try {
      if (importMode === 'replace' && !confirm(t('settings.confirmReplace'))) {
        return
      }
      const result = await importData(file, importMode)
      setMsg(
        importMode === 'replace'
          ? t('settings.imported', {
              items: result.items,
              categories: result.categories,
              images: result.images,
            })
          : t('settings.merged', {
              items: result.items,
              categories: result.categories,
              images: result.images,
            }),
      )
    } catch (e) {
      const raw = e instanceof Error ? e.message : ''
      setMsg(raw === 'INVALID_BACKUP' ? t('settings.importError') : t('settings.importFailed'))
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleInstall() {
    if (!deferredPrompt) {
      setMsg(t('settings.installDone'))
      return
    }
    await deferredPrompt.prompt()
    await deferredPrompt.userChoice
    setDeferredPrompt(null)
  }

  const themes = [
    { value: 'light' as const, label: t('theme.light'), icon: Sun },
    { value: 'dark' as const, label: t('theme.dark'), icon: Moon },
    { value: 'system' as const, label: t('theme.system'), icon: Monitor },
  ]

  const locales: { value: Locale; label: string }[] = [
    { value: 'zh-CN', label: t('lang.zhCN') },
    { value: 'en-US', label: t('lang.enUS') },
  ]

  const currencies: { value: Currency; label: string }[] = [
    { value: 'CNY', label: t('currency.cny') },
    { value: 'USD', label: t('currency.usd') },
    { value: 'EUR', label: t('currency.eur') },
    { value: 'GBP', label: t('currency.gbp') },
    { value: 'JPY', label: t('currency.jpy') },
  ]

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div>
        <h2 className="text-xl font-semibold">{t('settings.title')}</h2>
        <p className="text-sm text-zinc-500">{t('settings.itemCount', { count: itemCount })}</p>
      </div>

      <Card className="space-y-3">
        <h3 className="font-medium">{t('settings.appearance')}</h3>
        <div className="grid grid-cols-3 gap-2">
          {themes.map((ti) => (
            <button
              key={ti.value}
              onClick={() => setTheme(ti.value)}
              className={cn(
                'flex flex-col items-center gap-1 rounded-xl border px-3 py-3 text-sm transition',
                theme === ti.value
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'border-zinc-200 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800',
              )}
            >
              <ti.icon className="h-5 w-5" />
              {ti.label}
            </button>
          ))}
        </div>
      </Card>

      <Card className="space-y-3">
        <h3 className="font-medium">{t('settings.language')}</h3>
        <div className="grid grid-cols-2 gap-2">
          {locales.map((l) => (
            <button
              key={l.value}
              onClick={() => setLocale(l.value)}
              className={cn(
                'rounded-xl border px-3 py-2.5 text-sm transition',
                locale === l.value
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'border-zinc-200 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800',
              )}
            >
              {l.label}
            </button>
          ))}
        </div>
      </Card>

      <Card className="space-y-3">
        <h3 className="font-medium">{t('settings.currency')}</h3>
        <div className="grid grid-cols-3 gap-2">
          {currencies.map((c) => (
            <button
              key={c.value}
              onClick={() => setCurrency(c.value)}
              className={cn(
                'rounded-xl border px-3 py-2.5 text-sm transition',
                currency === c.value
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'border-zinc-200 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800',
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      </Card>

      <Card className="space-y-3">
        <h3 className="font-medium">{t('settings.defaultDays')}</h3>
        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              id="days"
              type="number"
              min={1}
              value={defaultDays}
              onChange={(e) => setDefaultDays(e.target.value)}
            />
          </div>
          <Button onClick={saveDays} className="self-end">
            {t('settings.save')}
          </Button>
        </div>
        <p className="text-xs text-zinc-400">
          {t('settings.daysHint', {
            currency: currencies.find((c) => c.value === currency)?.label ?? currency,
          })}
        </p>
      </Card>

      <Card className="space-y-3">
        <h3 className="font-medium">{t('settings.install')}</h3>
        <p className="text-sm text-zinc-500">{t('settings.installHint')}</p>
        <Button variant="secondary" onClick={handleInstall}>
          <DownloadCloud className="h-4 w-4" />
          {t('settings.install')}
        </Button>
      </Card>

      <Card className="space-y-3">
        <h3 className="font-medium">{t('settings.backup')}</h3>
        <p className="text-sm text-zinc-500">{t('settings.backupHint')}</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleExport}>
            <Download className="h-4 w-4" />
            {t('settings.export')}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setImportMode('replace')
              fileRef.current?.click()
            }}
          >
            <Upload className="h-4 w-4" />
            {t('settings.import')}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setImportMode('merge')
              fileRef.current?.click()
            }}
          >
            <Upload className="h-4 w-4" />
            {t('settings.importMerge')}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json,application/zip,.zip"
            className="hidden"
            onChange={(e) => handleImport(e.target.files?.[0])}
          />
        </div>
      </Card>

      <Card>
        <h3 className="font-medium">{t('settings.about')}</h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-500">
          {t('settings.aboutText1')}
          <br />
          {t('settings.aboutText2')}
        </p>
        <p className="mt-3 text-xs text-zinc-400">{t('settings.version')}</p>
      </Card>

      {msg && (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          {msg}
        </p>
      )}
    </div>
  )
}
