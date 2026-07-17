import { db, DEFAULT_SETTINGS } from './db'
import type { ExportData, Item } from '@/types'
import { generateId } from './utils'

export async function exportData(): Promise<ExportData> {
  const [categories, items, settings] = await Promise.all([
    db.categories.toArray(),
    db.items.toArray(),
    db.settings.get('main'),
  ])

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    categories,
    items,
    settings: settings ?? DEFAULT_SETTINGS,
  }
}

export async function downloadExport(): Promise<void> {
  const data = await exportData()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const date = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `家当备份-${date}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export async function importData(json: string, mode: 'merge' | 'replace' = 'replace'): Promise<{
  categories: number
  items: number
}> {
  const data = JSON.parse(json) as ExportData
  if (!data.version || !Array.isArray(data.items) || !Array.isArray(data.categories)) {
    throw new Error('备份文件格式不正确')
  }

  if (mode === 'replace') {
    await db.transaction('rw', db.categories, db.items, db.images, db.settings, async () => {
      await db.images.clear()
      await db.items.clear()
      await db.categories.clear()
      await db.categories.bulkAdd(data.categories)
      // 导入不含图片 blob，清空 imageIds
      const items: Item[] = data.items.map((item) => ({
        ...item,
        imageIds: [],
      }))
      await db.items.bulkAdd(items)
      if (data.settings) {
        await db.settings.put({ ...data.settings, id: 'main' })
      }
    })
    return { categories: data.categories.length, items: data.items.length }
  }

  // merge
  let catAdded = 0
  let itemAdded = 0
  await db.transaction('rw', db.categories, db.items, db.settings, async () => {
    const existingCats = await db.categories.toArray()
    const nameToId = new Map(existingCats.map((c) => [c.name, c.id]))

    for (const cat of data.categories) {
      if (!nameToId.has(cat.name)) {
        const id = generateId()
        await db.categories.add({ ...cat, id })
        nameToId.set(cat.name, id)
        catAdded++
      }
    }

    const existingIds = new Set((await db.items.toArray()).map((i) => i.id))
    for (const item of data.items) {
      const categoryId = nameToId.get(
        data.categories.find((c) => c.id === item.categoryId)?.name ?? '',
      ) ?? item.categoryId

      if (existingIds.has(item.id)) {
        continue
      }
      await db.items.add({
        ...item,
        categoryId,
        imageIds: [],
      })
      itemAdded++
    }
  })

  return { categories: catAdded, items: itemAdded }
}
