import imageCompression from 'browser-image-compression'
import { db } from './db'
import { generateId } from './utils'
import type { ItemImage } from '@/types'

export async function compressImage(file: File): Promise<File> {
  return imageCompression(file, {
    maxSizeMB: 0.5,
    maxWidthOrHeight: 1280,
    useWebWorker: true,
    fileType: 'image/webp',
  })
}

export async function saveImage(file: File): Promise<string> {
  const compressed = await compressImage(file)
  const id = generateId()
  const record: ItemImage = {
    id,
    blob: compressed,
    mime: compressed.type || 'image/webp',
    createdAt: Date.now(),
  }
  await db.images.add(record)
  return id
}

export async function deleteImages(ids: string[]): Promise<void> {
  if (ids.length === 0) return
  await db.images.bulkDelete(ids)
}

const urlCache = new Map<string, string>()

export async function getImageUrl(id: string): Promise<string | null> {
  if (urlCache.has(id)) return urlCache.get(id)!
  const img = await db.images.get(id)
  if (!img) return null
  const url = URL.createObjectURL(img.blob)
  urlCache.set(id, url)
  return url
}

export function revokeImageUrl(id: string): void {
  const url = urlCache.get(id)
  if (url) {
    URL.revokeObjectURL(url)
    urlCache.delete(id)
  }
}
