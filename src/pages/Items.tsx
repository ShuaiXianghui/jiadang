import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Plus, Search } from 'lucide-react'
import { db } from '@/lib/db'
import { calcItemMetrics } from '@/lib/calc'
import { categoryLabel } from '@/lib/categories'
import type { ItemStatus, SortField } from '@/types'
import { useI18n } from '@/i18n'
import { ItemCard } from '@/components/ItemCard'
import { Button } from '@/components/ui/Button'
import { Empty } from '@/components/ui/Empty'
import { cn } from '@/lib/utils'

export function Items() {
  const items = useLiveQuery(() => db.items.toArray(), []) ?? []
  const categories = useLiveQuery(() => db.categories.orderBy('sort').toArray(), []) ?? []
  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  )
  const { t } = useI18n()

  const statusTabs: { value: ItemStatus | 'all'; label: string }[] = [
    { value: 'all', label: t('items.status.all') },
    { value: 'active', label: t('status.active') },
    { value: 'retired', label: t('status.retired') },
    { value: 'sold', label: t('status.sold') },
  ]

  const sortOptions: { value: SortField; label: string }[] = [
    { value: 'dailyCost', label: t('items.sort.dailyCost') },
    { value: 'purchasePrice', label: t('items.sort.purchasePrice') },
    { value: 'purchaseDate', label: t('items.sort.purchaseDate') },
    { value: 'daysHeld', label: t('items.sort.daysHeld') },
    { value: 'name', label: t('items.sort.name') },
  ]

  const [status, setStatus] = useState<ItemStatus | 'all'>('all')
  const [categoryId, setCategoryId] = useState('all')
  const [keyword, setKeyword] = useState('')
  const [sortField, setSortField] = useState<SortField>('purchaseDate')
  const [sortAsc, setSortAsc] = useState(false)

  const filtered = useMemo(() => {
    let list = items
    if (status !== 'all') list = list.filter((i) => i.status === status)
    if (categoryId !== 'all') list = list.filter((i) => i.categoryId === categoryId)
    if (keyword.trim()) {
      const k = keyword.trim().toLowerCase()
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(k) ||
          i.tags.some((tag) => tag.toLowerCase().includes(k)) ||
          (i.note ?? '').toLowerCase().includes(k),
      )
    }

    const withMetrics = list.map((item) => ({ item, metrics: calcItemMetrics(item) }))
    withMetrics.sort((a, b) => {
      let cmp = 0
      switch (sortField) {
        case 'dailyCost':
          cmp = a.metrics.dailyCost - b.metrics.dailyCost
          break
        case 'purchasePrice':
          cmp = a.item.purchasePrice - b.item.purchasePrice
          break
        case 'purchaseDate':
          cmp = a.item.purchaseDate.localeCompare(b.item.purchaseDate)
          break
        case 'daysHeld':
          cmp = a.metrics.daysHeld - b.metrics.daysHeld
          break
        case 'name':
          cmp = a.item.name.localeCompare(b.item.name)
          break
      }
      return sortAsc ? cmp : -cmp
    })
    return withMetrics.map((x) => x.item)
  }, [items, status, categoryId, keyword, sortField, sortAsc])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">{t('items.title')}</h2>
          <p className="text-sm text-zinc-500">{t('items.count', { count: filtered.length })}</p>
        </div>
        <Link to="/items/new">
          <Button size="sm">
            <Plus className="h-4 w-4" />
            {t('items.add')}
          </Button>
        </Link>
      </div>

      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={t('items.searchPlaceholder')}
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatus(tab.value)}
              className={cn(
                'rounded-full px-3 py-1 text-sm transition',
                status === tab.value
                  ? 'bg-emerald-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-9 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="all">{t('items.allCategories')}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {categoryLabel(c.name, t)}
              </option>
            ))}
          </select>
          <select
            value={sortField}
            onChange={(e) => setSortField(e.target.value as SortField)}
            className="h-9 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {t('items.sortBy', { label: o.label })}
              </option>
            ))}
          </select>
          <button
            onClick={() => setSortAsc((v) => !v)}
            className="h-9 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {sortAsc ? t('items.asc') : t('items.desc')}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Empty
          title={items.length === 0 ? t('items.emptyTitle') : t('items.noMatchTitle')}
          description={items.length === 0 ? t('items.emptyDesc') : t('items.noMatchDesc')}
          action={
            items.length === 0 ? (
              <Link to="/items/new">
                <Button>
                  <Plus className="h-4 w-4" />
                  {t('items.emptyAction')}
                </Button>
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              category={categoryMap.get(item.categoryId)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
