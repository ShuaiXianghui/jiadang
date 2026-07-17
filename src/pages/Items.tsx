import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Plus, Search } from 'lucide-react'
import { db } from '@/lib/db'
import { calcItemMetrics } from '@/lib/calc'
import type { ItemStatus, SortField } from '@/types'
import { ItemCard } from '@/components/ItemCard'
import { Button } from '@/components/ui/Button'
import { Empty } from '@/components/ui/Empty'
import { cn } from '@/lib/utils'

const statusTabs: { value: ItemStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '服役中' },
  { value: 'retired', label: '已退役' },
  { value: 'sold', label: '已卖出' },
]

const sortOptions: { value: SortField; label: string }[] = [
  { value: 'dailyCost', label: '日均成本' },
  { value: 'purchasePrice', label: '购入价' },
  { value: 'purchaseDate', label: '购买日' },
  { value: 'daysHeld', label: '持有天数' },
  { value: 'name', label: '名称' },
]

export function Items() {
  const items = useLiveQuery(() => db.items.toArray(), []) ?? []
  const categories = useLiveQuery(() => db.categories.orderBy('sort').toArray(), []) ?? []
  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  )

  const [status, setStatus] = useState<ItemStatus | 'all'>('all')
  const [categoryId, setCategoryId] = useState('all')
  const [keyword, setKeyword] = useState('')
  const [sortField, setSortField] = useState<SortField>('purchaseDate')
  const [sortAsc, setSortAsc] = useState(false)

  const filtered = useMemo(() => {
    let list = [...items]
    if (status !== 'all') list = list.filter((i) => i.status === status)
    if (categoryId !== 'all') list = list.filter((i) => i.categoryId === categoryId)
    if (keyword.trim()) {
      const k = keyword.trim().toLowerCase()
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(k) ||
          i.tags.some((t) => t.toLowerCase().includes(k)) ||
          (i.note ?? '').toLowerCase().includes(k),
      )
    }

    list.sort((a, b) => {
      const ma = calcItemMetrics(a)
      const mb = calcItemMetrics(b)
      let cmp = 0
      switch (sortField) {
        case 'dailyCost':
          cmp = ma.dailyCost - mb.dailyCost
          break
        case 'purchasePrice':
          cmp = a.purchasePrice - b.purchasePrice
          break
        case 'purchaseDate':
          cmp = a.purchaseDate.localeCompare(b.purchaseDate)
          break
        case 'daysHeld':
          cmp = ma.daysHeld - mb.daysHeld
          break
        case 'name':
          cmp = a.name.localeCompare(b.name, 'zh-CN')
          break
      }
      return sortAsc ? cmp : -cmp
    })
    return list
  }, [items, status, categoryId, keyword, sortField, sortAsc])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">物品</h2>
          <p className="text-sm text-zinc-500">共 {filtered.length} 件</p>
        </div>
        <Link to="/items/new">
          <Button size="sm">
            <Plus className="h-4 w-4" />
            添加
          </Button>
        </Link>
      </div>

      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索名称、标签、备注"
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
            <option value="all">全部分类</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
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
                按{o.label}
              </option>
            ))}
          </select>
          <button
            onClick={() => setSortAsc((v) => !v)}
            className="h-9 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {sortAsc ? '升序' : '降序'}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Empty
          title={items.length === 0 ? '还没有物品' : '没有匹配的物品'}
          description={items.length === 0 ? '添加第一件家当吧' : '试试调整筛选条件'}
          action={
            items.length === 0 ? (
              <Link to="/items/new">
                <Button>
                  <Plus className="h-4 w-4" />
                  添加物品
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
