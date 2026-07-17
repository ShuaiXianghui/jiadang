import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Download, Moon, Sun, Monitor, Upload } from 'lucide-react'
import { db, getSettings, updateSettings } from '@/lib/db'
import { downloadExport, importData } from '@/lib/export'
import { useThemeStore } from '@/stores/theme'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { cn } from '@/lib/utils'

export function Settings() {
  const { theme, setTheme } = useThemeStore()
  const itemCount = useLiveQuery(() => db.items.count(), []) ?? 0
  const [defaultDays, setDefaultDays] = useState('365')
  const [msg, setMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getSettings().then((s) => setDefaultDays(String(s.defaultExpectedDays)))
  }, [])

  async function saveDays() {
    const n = Number(defaultDays)
    if (!Number.isFinite(n) || n < 1) {
      setMsg('预计天数无效')
      return
    }
    await updateSettings({ defaultExpectedDays: n })
    setMsg('已保存默认预计天数')
  }

  async function handleExport() {
    await downloadExport()
    setMsg('备份已下载（不含图片二进制）')
  }

  async function handleImport(file: File | undefined, mode: 'replace' | 'merge') {
    if (!file) return
    try {
      const text = await file.text()
      if (mode === 'replace' && !confirm('替换模式会清空现有物品与分类，确认？')) {
        return
      }
      const result = await importData(text, mode)
      setMsg(
        mode === 'replace'
          ? `已导入 ${result.items} 件物品、${result.categories} 个分类`
          : `合并新增 ${result.items} 件物品、${result.categories} 个分类`,
      )
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '导入失败')
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  const themes = [
    { value: 'light' as const, label: '浅色', icon: Sun },
    { value: 'dark' as const, label: '深色', icon: Moon },
    { value: 'system' as const, label: '跟随系统', icon: Monitor },
  ]

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div>
        <h2 className="text-xl font-semibold">设置</h2>
        <p className="text-sm text-zinc-500">当前共 {itemCount} 件物品</p>
      </div>

      <Card className="space-y-3">
        <h3 className="font-medium">外观</h3>
        <div className="grid grid-cols-3 gap-2">
          {themes.map((t) => (
            <button
              key={t.value}
              onClick={() => setTheme(t.value)}
              className={cn(
                'flex flex-col items-center gap-1 rounded-xl border px-3 py-3 text-sm transition',
                theme === t.value
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'border-zinc-200 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800',
              )}
            >
              <t.icon className="h-5 w-5" />
              {t.label}
            </button>
          ))}
        </div>
      </Card>

      <Card className="space-y-3">
        <h3 className="font-medium">默认预计使用天数</h3>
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
            保存
          </Button>
        </div>
        <p className="text-xs text-zinc-400">新建物品时的默认值，货币固定为人民币 ¥</p>
      </Card>

      <Card className="space-y-3">
        <h3 className="font-medium">数据备份</h3>
        <p className="text-sm text-zinc-500">
          数据保存在本机浏览器 IndexedDB。建议定期导出 JSON 备份。图片暂不包含在备份中。
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleExport}>
            <Download className="h-4 w-4" />
            导出备份
          </Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" />
            导入（替换）
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => handleImport(e.target.files?.[0], 'replace')}
          />
        </div>
      </Card>

      <Card>
        <h3 className="font-medium">关于家当</h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-500">
          物品的价值，不是它标价多少，而是它为你服务了多少天。
          <br />
          买得贵用得久，就是最划算的投资。
        </p>
        <p className="mt-3 text-xs text-zinc-400">版本 0.1.0 · 个人自用 · 本地优先</p>
      </Card>

      {msg && (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          {msg}
        </p>
      )}
    </div>
  )
}
