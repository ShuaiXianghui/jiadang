import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Plus, Trash2 } from 'lucide-react'
import { db } from '@/lib/db'
import { CATEGORY_GROUPS, categoryLabel, isDefaultCategoryName } from '@/lib/categories'
import { generateId } from '@/lib/utils'
import { useI18n } from '@/i18n'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Empty } from '@/components/ui/Empty'

export function Categories() {
  const rawCategories = useLiveQuery(() => db.categories.orderBy('sort').toArray(), []) ?? []
  const items = useLiveQuery(() => db.items.toArray(), []) ?? []
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const { t } = useI18n()

  const categories = useMemo(() => {
    const seen = new Set<string>()
    return rawCategories.filter((c) => {
      if (seen.has(c.name)) return false
      seen.add(c.name)
      return true
    })
  }, [rawCategories])

  const countMap = useMemo(() => {
    const m = new Map<string, number>()
    for (const i of items) {
      m.set(i.categoryId, (m.get(i.categoryId) ?? 0) + 1)
    }
    const nameToKeepId = new Map(categories.map((c) => [c.name, c.id]))
    for (const raw of rawCategories) {
      const keepId = nameToKeepId.get(raw.name)
      if (keepId && keepId !== raw.id) {
        const n = m.get(raw.id) ?? 0
        if (n > 0) {
          m.set(keepId, (m.get(keepId) ?? 0) + n)
          m.delete(raw.id)
        }
      }
    }
    return m
  }, [items, categories, rawCategories])

  const grouped = useMemo(() => {
    const byName = new Map(categories.map((c) => [c.name, c]))
    const used = new Set<string>()
    const sections: { title: string; cats: typeof categories }[] = []

    for (const g of CATEGORY_GROUPS) {
      const cats = g.names
        .map((n) => byName.get(n))
        .filter((c): c is NonNullable<typeof c> => Boolean(c))
      cats.forEach((c) => used.add(c.id))
      if (cats.length) sections.push({ title: t(g.titleKey), cats })
    }

    const custom = categories.filter((c) => !used.has(c.id))
    if (custom.length) {
      sections.push({ title: t('categories.custom'), cats: custom })
    }
    return sections
  }, [categories, t])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const n = name.trim()
    if (!n) {
      setError(t('categories.nameRequired'))
      return
    }
    if (categories.some((c) => c.name === n || categoryLabel(c.name, t) === n)) {
      setError(t('categories.alreadyExists'))
      return
    }
    const maxSort = categories.reduce((m, c) => Math.max(m, c.sort), -1)
    await db.categories.add({
      id: generateId(),
      name: n,
      sort: maxSort + 1,
      createdAt: Date.now(),
    })
    setName('')
    setError('')
  }

  async function handleDelete(id: string, catName: string) {
    if (isDefaultCategoryName(catName)) return
    const display = categoryLabel(catName, t)
    const count = countMap.get(id) ?? 0
    if (count > 0) {
      alert(t('categories.deleteBlocked', { name: display, count }))
      return
    }
    if (!confirm(t('categories.confirmDelete', { name: display }))) return
    await db.categories.delete(id)
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div>
        <h2 className="text-xl font-semibold">{t('categories.title')}</h2>
        <p className="text-sm text-zinc-500">{t('categories.subtitle')}</p>
      </div>

      <Card>
        <form onSubmit={handleAdd} className="flex gap-2">
          <div className="flex-1">
            <Input
              id="catName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('categories.placeholder')}
            />
          </div>
          <Button type="submit" className="shrink-0 self-end">
            <Plus className="h-4 w-4" />
            {t('categories.add')}
          </Button>
        </form>
        {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
      </Card>

      {categories.length === 0 ? (
        <Empty title={t('categories.empty')} />
      ) : (
        <div className="space-y-5">
          {grouped.map((section) => (
            <div key={section.title}>
              <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-400">
                {section.title}
              </h3>
              <div className="space-y-2">
                {section.cats.map((cat) => {
                  const count = countMap.get(cat.id) ?? 0
                  const isDefault = isDefaultCategoryName(cat.name)
                  return (
                    <Card key={cat.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-medium">{categoryLabel(cat.name, t)}</p>
                        <p className="text-xs text-zinc-400">{t('categories.itemCount', { count })}</p>
                      </div>
                      {!isDefault && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(cat.id, cat.name)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      )}
                    </Card>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
