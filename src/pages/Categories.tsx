import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Plus, Trash2 } from 'lucide-react'
import { db } from '@/lib/db'
import { CATEGORY_GROUPS } from '@/lib/categories'
import { generateId } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Empty } from '@/components/ui/Empty'

export function Categories() {
  const rawCategories = useLiveQuery(() => db.categories.orderBy('sort').toArray(), []) ?? []
  const items = useLiveQuery(() => db.items.toArray(), []) ?? []
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  // 按名称去重展示，防止库内偶发重复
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
    // 把重复分类 id 的数量合并到保留的那条上（按名称）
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
      if (cats.length) sections.push({ title: g.title, cats })
    }

    const custom = categories.filter((c) => !used.has(c.id))
    if (custom.length) {
      sections.push({ title: '自定义', cats: custom })
    }
    return sections
  }, [categories])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const n = name.trim()
    if (!n) {
      setError('请输入分类名')
      return
    }
    if (categories.some((c) => c.name === n)) {
      setError('分类已存在')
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
    const count = countMap.get(id) ?? 0
    if (count > 0) {
      alert(`分类「${catName}」下还有 ${count} 件物品，无法删除`)
      return
    }
    if (!confirm(`删除分类「${catName}」？`)) return
    await db.categories.delete(id)
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div>
        <h2 className="text-xl font-semibold">分类管理</h2>
        <p className="text-sm text-zinc-500">
          六大类：数码 / 服饰 / 家居 / 出行 / 收藏 / 其他
        </p>
      </div>

      <Card>
        <form onSubmit={handleAdd} className="flex gap-2">
          <div className="flex-1">
            <Input
              id="catName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="自定义分类名称"
            />
          </div>
          <Button type="submit" className="shrink-0 self-end">
            <Plus className="h-4 w-4" />
            添加
          </Button>
        </form>
        {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
      </Card>

      {categories.length === 0 ? (
        <Empty title="暂无分类" />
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
                  return (
                    <Card key={cat.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-medium">{cat.name}</p>
                        <p className="text-xs text-zinc-400">{count} 件物品</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(cat.id, cat.name)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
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
