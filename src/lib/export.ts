import JSZip from 'jszip'
import { db, DEFAULT_SETTINGS } from './db'
import type { ExportData, Item, ItemImage } from '@/types'
import { generateId } from './utils'

const EXPORT_VERSION = 2

export async function exportData(): Promise<ExportData> {
  const [categories, items, settings] = await Promise.all([
    db.categories.toArray(),
    db.items.toArray(),
    db.settings.get('main'),
  ])

  return {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    categories,
    items,
    settings: settings ?? DEFAULT_SETTINGS,
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export async function downloadExport(): Promise<'zip' | 'json'> {
  const data = await exportData()
  const images = await db.images.toArray()
  const date = new Date().toISOString().slice(0, 10)

  if (images.length === 0) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    downloadBlob(blob, `家当备份-${date}.json`)
    return 'json'
  }

  const zip = new JSZip()
  zip.file('data.json', JSON.stringify(data, null, 2))
  const folder = zip.folder('images')
  if (folder) {
    for (const img of images) {
      const ext = mimeToExt(img.mime)
      folder.file(`${img.id}.${ext}`, img.blob)
    }
  }
  const content = await zip.generateAsync({ type: 'blob' })
  downloadBlob(content, `家当备份-${date}.zip`)
  return 'zip'
}

function mimeToExt(mime: string): string {
  if (mime.includes('png')) return 'png'
  if (mime.includes('jpeg') || mime.includes('jpg')) return 'jpg'
  if (mime.includes('gif')) return 'gif'
  if (mime.includes('webp')) return 'webp'
  return 'bin'
}

function extToMime(ext: string): string {
  switch (ext.toLowerCase()) {
    case 'png':
      return 'image/png'
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg'
    case 'gif':
      return 'image/gif'
    case 'webp':
      return 'image/webp'
    default:
      return 'application/octet-stream'
  }
}

async function parseBackupFile(file: File | string): Promise<{
  data: ExportData
  images: Map<string, { blob: Blob; mime: string }>
}> {
  const imageMap = new Map<string, { blob: Blob; mime: string }>()

  if (typeof file === 'string') {
    const data = JSON.parse(file) as ExportData
    return { data, images: imageMap }
  }

  const name = file.name.toLowerCase()
  if (name.endsWith('.zip') || file.type === 'application/zip' || file.type === 'application/x-zip-compressed') {
    const zip = await JSZip.loadAsync(await file.arrayBuffer())
    const dataFile = zip.file('data.json')
    if (!dataFile) throw new Error('INVALID_BACKUP')
    const data = JSON.parse(await dataFile.async('string')) as ExportData

    const entries = Object.keys(zip.files).filter((p) => p.startsWith('images/') && !zip.files[p].dir)
    for (const path of entries) {
      const base = path.split('/').pop() ?? ''
      const dot = base.lastIndexOf('.')
      if (dot <= 0) continue
      const id = base.slice(0, dot)
      const ext = base.slice(dot + 1)
      const blob = await zip.files[path].async('blob')
      const mime = extToMime(ext)
      imageMap.set(id, { blob: new Blob([blob], { type: mime }), mime })
    }
    return { data, images: imageMap }
  }

  const text = await file.text()
  const data = JSON.parse(text) as ExportData
  return { data, images: imageMap }
}

function sanitizeItems(items: Item[], keepImageIds: boolean): Item[] {
  return items.map((item) => ({
    ...item,
    imageIds: keepImageIds ? item.imageIds : [],
  }))
}

export async function importData(
  source: File | string,
  mode: 'merge' | 'replace' = 'replace',
): Promise<{ categories: number; items: number; images: number }> {
  const { data, images } = await parseBackupFile(source)
  if (!data.version || !Array.isArray(data.items) || !Array.isArray(data.categories)) {
    throw new Error('INVALID_BACKUP')
  }

  const hasImages = images.size > 0

  if (mode === 'replace') {
    let imageCount = 0
    await db.transaction('rw', db.categories, db.items, db.images, db.settings, async () => {
      await db.images.clear()
      await db.items.clear()
      await db.categories.clear()
      await db.categories.bulkAdd(data.categories)

      const items = sanitizeItems(data.items, hasImages)
      if (hasImages) {
        for (const item of items) {
          item.imageIds = item.imageIds.filter((id) => images.has(id))
        }
      }
      await db.items.bulkAdd(items)

      if (hasImages) {
        const records: ItemImage[] = []
        for (const [id, img] of images) {
          records.push({
            id,
            blob: img.blob,
            mime: img.mime,
            createdAt: Date.now(),
          })
        }
        if (records.length) {
          await db.images.bulkAdd(records)
          imageCount = records.length
        }
      }

      if (data.settings) {
        await db.settings.put({ ...data.settings, id: 'main' })
      }
    })
    return {
      categories: data.categories.length,
      items: data.items.length,
      images: imageCount,
    }
  }

  // merge
  let catAdded = 0
  let itemAdded = 0
  let imageCount = 0

  await db.transaction('rw', db.categories, db.items, db.images, db.settings, async () => {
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
    const existingImageIds = new Set((await db.images.toArray()).map((i) => i.id))

    for (const item of data.items) {
      const categoryId =
        nameToId.get(data.categories.find((c) => c.id === item.categoryId)?.name ?? '') ??
        item.categoryId

      if (existingIds.has(item.id)) continue

      const newImageIds: string[] = []
      if (hasImages) {
        for (const oldId of item.imageIds) {
          const img = images.get(oldId)
          if (!img) continue
          const newId = existingImageIds.has(oldId) ? generateId() : oldId
          await db.images.add({
            id: newId,
            blob: img.blob,
            mime: img.mime,
            createdAt: Date.now(),
          })
          existingImageIds.add(newId)
          newImageIds.push(newId)
          imageCount++
        }
      }

      await db.items.add({
        ...item,
        categoryId,
        imageIds: newImageIds,
      })
      itemAdded++
    }
  })

  return { categories: catAdded, items: itemAdded, images: imageCount }
}
