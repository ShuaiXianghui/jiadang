import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowLeft, ImagePlus, X } from 'lucide-react'
import { db, getSettings } from '@/lib/db'
import { saveImage, deleteImages } from '@/lib/image'
import { suggestCategoryName } from '@/lib/categories'
import { suggestThumbKey } from '@/lib/thumbnails'
import { generateId, todayIso } from '@/lib/utils'
import type { Item } from '@/types'
import { useI18n } from '@/i18n'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { ItemImage } from '@/components/ItemImage'
import { ThumbPicker } from '@/components/ThumbPicker'
import { Card } from '@/components/ui/Card'

export function ItemForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const categories = useLiveQuery(() => db.categories.orderBy('sort').toArray(), []) ?? []
  const existing = useLiveQuery(() => (id ? db.items.get(id) : undefined), [id])
  const { t } = useI18n()

  const [name, setName] = useState('')
  const [purchasePrice, setPurchasePrice] = useState('')
  const [purchaseDate, setPurchaseDate] = useState(todayIso())
  const [categoryId, setCategoryId] = useState('')
  const [tags, setTags] = useState('')
  const [note, setNote] = useState('')
  const [expectedDays, setExpectedDays] = useState('365')
  const [imageIds, setImageIds] = useState<string[]>([])
  const [newImageIds, setNewImageIds] = useState<string[]>([])
  const [thumbKey, setThumbKey] = useState('package')
  const [thumbManual, setThumbManual] = useState(false)
  const [categoryManual, setCategoryManual] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isEdit && existing) {
      setName(existing.name)
      setPurchasePrice(String(existing.purchasePrice))
      setPurchaseDate(existing.purchaseDate)
      setCategoryId(existing.categoryId)
      setTags(existing.tags.join(', '))
      setNote(existing.note ?? '')
      setExpectedDays(String(existing.expectedDays))
      setImageIds(existing.imageIds)
      setThumbKey(existing.thumbKey || suggestThumbKey(existing.name))
      setThumbManual(Boolean(existing.thumbKey))
      setCategoryManual(true)
    }
  }, [isEdit, existing])

  useEffect(() => {
    if (!isEdit && categories.length > 0 && !categoryId) {
      setCategoryId(categories[0].id)
    }
  }, [isEdit, categories, categoryId])

  function applyNameSuggestions(v: string) {
    setName(v)
    if (!thumbManual) setThumbKey(suggestThumbKey(v))
    if (!isEdit && !categoryManual) {
      const suggested = suggestCategoryName(v)
      if (suggested) {
        const cat = categories.find((c) => c.name === suggested)
        if (cat) setCategoryId(cat.id)
      }
    }
  }

  useEffect(() => {
    if (!isEdit) {
      getSettings().then((s) => setExpectedDays(String(s.defaultExpectedDays)))
    }
  }, [isEdit])

  async function handleImagePick(files: FileList | null) {
    if (!files?.length) return
    setError('')
    try {
      const ids: string[] = []
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue
        const imgId = await saveImage(file)
        ids.push(imgId)
      }
      setImageIds((prev) => [...prev, ...ids])
      setNewImageIds((prev) => [...prev, ...ids])
    } catch {
      setError(t('form.imageError'))
    }
  }

  async function removeImage(imgId: string) {
    setImageIds((prev) => prev.filter((x) => x !== imgId))
    if (newImageIds.includes(imgId)) {
      await deleteImages([imgId])
      setNewImageIds((prev) => prev.filter((x) => x !== imgId))
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const price = Number(purchasePrice)
    const days = Number(expectedDays)
    if (!name.trim()) {
      setError(t('form.nameRequired'))
      return
    }
    if (!Number.isFinite(price) || price < 0) {
      setError(t('form.invalidPrice'))
      return
    }
    if (!purchaseDate) {
      setError(t('form.dateRequired'))
      return
    }
    if (!categoryId) {
      setError(t('form.categoryRequired'))
      return
    }
    if (!Number.isFinite(days) || days < 1) {
      setError(t('form.invalidDays'))
      return
    }

    setSaving(true)
    try {
      const now = Date.now()
      const tagList = tags
        .split(/[,，、\s]+/)
        .map((t) => t.trim())
        .filter(Boolean)

      if (isEdit && id && existing) {
        const removed = existing.imageIds.filter((x) => !imageIds.includes(x))
        if (removed.length) await deleteImages(removed)
        await db.items.update(id, {
          name: name.trim(),
          purchasePrice: price,
          purchaseDate,
          categoryId,
          tags: tagList,
          note: note.trim() || undefined,
          imageIds,
          thumbKey,
          expectedDays: days,
          updatedAt: now,
        })
        navigate(`/items/${id}`)
      } else {
        const item: Item = {
          id: generateId(),
          name: name.trim(),
          purchasePrice: price,
          purchaseDate,
          categoryId,
          tags: tagList,
          note: note.trim() || undefined,
          imageIds,
          thumbKey,
          expectedDays: days,
          status: 'active',
          createdAt: now,
          updatedAt: now,
        }
        await db.items.add(item)
        navigate(`/items/${item.id}`)
      }
    } catch {
      setError(t('form.saveFailed'))
    } finally {
      setSaving(false)
    }
  }

  if (isEdit && existing === undefined) {
    return <p className="text-sm text-zinc-500">{t('app.loading')}</p>
  }
  if (isEdit && existing === null) {
    return <p className="text-sm text-red-500">{t('detail.notFound')}</p>
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center gap-3">
        <Link to={isEdit ? `/items/${id}` : '/items'}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h2 className="text-xl font-semibold">{isEdit ? t('form.editTitle') : t('form.addTitle')}</h2>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <p className="mb-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">{t('form.image')}</p>
            <div className="flex flex-wrap gap-2">
              {imageIds.length === 0 && (
                <ItemImage
                  thumbKey={thumbKey}
                  name={name}
                  className="h-20 w-20 rounded-xl"
                  alt={t('form.preview')}
                />
              )}
              {imageIds.map((imgId) => (
                <div key={imgId} className="relative">
                  <ItemImage imageId={imgId} className="h-20 w-20 rounded-xl" alt="" />
                  <button
                    type="button"
                    onClick={() => removeImage(imgId)}
                    className="absolute -right-1.5 -top-1.5 rounded-full bg-zinc-900 p-0.5 text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 text-zinc-400 hover:border-emerald-500 hover:text-emerald-600 dark:border-zinc-600">
                <ImagePlus className="h-5 w-5" />
                <span className="mt-1 text-[10px]">{t('form.upload')}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleImagePick(e.target.files)}
                />
              </label>
            </div>
          </div>

          <Input
            id="name"
            label={t('form.name')}
            value={name}
            onChange={(e) => applyNameSuggestions(e.target.value)}
            placeholder={t('form.namePlaceholder')}
            required
          />

          <ThumbPicker
            value={thumbKey}
            onChange={(key) => {
              setThumbKey(key)
              setThumbManual(true)
            }}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              id="price"
              label={t('form.priceLabel')}
              type="number"
              min={0}
              step="0.01"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(e.target.value)}
              placeholder={t('form.pricePlaceholder')}
              required
            />
            <Input
              id="date"
              label={t('form.purchaseDate')}
              type="date"
              value={purchaseDate}
              max={todayIso()}
              onChange={(e) => setPurchaseDate(e.target.value)}
              required
            />
          </div>
          <Select
            id="category"
            label={t('form.category')}
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value)
              setCategoryManual(true)
            }}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Input
            id="expectedDays"
            label={t('form.expectedDays')}
            type="number"
            min={1}
            value={expectedDays}
            onChange={(e) => setExpectedDays(e.target.value)}
          />
          <Input
            id="tags"
            label={t('form.tags')}
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder={t('form.tagsPlaceholder')}
          />
          <Textarea
            id="note"
            label={t('form.note')}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t('form.notePlaceholder')}
          />

          {error && <p className="text-sm text-red-500">{error}</p>}

          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? t('form.saving') : isEdit ? t('form.saveEdit') : t('form.saveAdd')}
          </Button>
        </form>
      </Card>
    </div>
  )
}
