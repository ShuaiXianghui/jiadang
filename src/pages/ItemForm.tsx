import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ImagePlus, X } from 'lucide-react'
import { db, getSettings } from '@/lib/db'
import { saveImage, deleteImages } from '@/lib/image'
import { categoryLabel, suggestCategoryName } from '@/lib/categories'
import { suggestThumbKey } from '@/lib/thumbnails'
import { createItemSchema, type ItemFormValues } from '@/lib/itemSchema'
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

  const [imageIds, setImageIds] = useState<string[]>([])
  const [newImageIds, setNewImageIds] = useState<string[]>([])
  const [thumbKey, setThumbKey] = useState('package')
  const [thumbManual, setThumbManual] = useState(false)
  const [categoryManual, setCategoryManual] = useState(false)
  const [formError, setFormError] = useState('')

  const schema = useMemo(
    () =>
      createItemSchema({
        nameRequired: t('form.nameRequired'),
        invalidPrice: t('form.invalidPrice'),
        dateRequired: t('form.dateRequired'),
        categoryRequired: t('form.categoryRequired'),
        invalidDays: t('form.invalidDays'),
      }),
    [t],
  )

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ItemFormValues>({
    // zod 4 + RHF 类型推断过深会导致 tsc 卡死，运行时校验仍走 zod
    resolver: zodResolver(schema) as never,
    defaultValues: {
      name: '',
      purchasePrice: '',
      purchaseDate: todayIso(),
      categoryId: '',
      expectedDays: '365',
      tags: '',
      note: '',
    },
  })

  const nameValue = watch('name')
  const categoryId = watch('categoryId')

  useEffect(() => {
    if (isEdit && existing) {
      reset({
        name: existing.name,
        purchasePrice: String(existing.purchasePrice),
        purchaseDate: existing.purchaseDate,
        categoryId: existing.categoryId,
        expectedDays: String(existing.expectedDays),
        tags: existing.tags.join(', '),
        note: existing.note ?? '',
      })
      setImageIds(existing.imageIds)
      setThumbKey(existing.thumbKey || suggestThumbKey(existing.name))
      setThumbManual(Boolean(existing.thumbKey))
      setCategoryManual(true)
    }
  }, [isEdit, existing, reset])

  useEffect(() => {
    if (!isEdit && categories.length > 0 && !categoryId) {
      setValue('categoryId', categories[0].id)
    }
  }, [isEdit, categories, categoryId, setValue])

  useEffect(() => {
    if (!isEdit) {
      getSettings().then((s) => setValue('expectedDays', String(s.defaultExpectedDays)))
    }
  }, [isEdit, setValue])

  function onNameChange(v: string) {
    setValue('name', v, { shouldValidate: true })
    if (!thumbManual) setThumbKey(suggestThumbKey(v))
    if (!isEdit && !categoryManual) {
      const suggested = suggestCategoryName(v)
      if (suggested) {
        const cat = categories.find((c) => c.name === suggested)
        if (cat) setValue('categoryId', cat.id)
      }
    }
  }

  async function handleImagePick(files: FileList | null) {
    if (!files?.length) return
    setFormError('')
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
      setFormError(t('form.imageError'))
    }
  }

  async function removeImage(imgId: string) {
    setImageIds((prev) => prev.filter((x) => x !== imgId))
    if (newImageIds.includes(imgId)) {
      await deleteImages([imgId])
      setNewImageIds((prev) => prev.filter((x) => x !== imgId))
    }
  }

  async function onSubmit(values: ItemFormValues) {
    setFormError('')
    const price = Number(values.purchasePrice)
    const days = Number(values.expectedDays)
    const now = Date.now()
    const tagList = values.tags
      .split(/[,，、\s]+/)
      .map((x) => x.trim())
      .filter(Boolean)

    try {
      if (isEdit && id && existing) {
        const removed = existing.imageIds.filter((x) => !imageIds.includes(x))
        if (removed.length) await deleteImages(removed)
        await db.items.update(id, {
          name: values.name.trim(),
          purchasePrice: price,
          purchaseDate: values.purchaseDate,
          categoryId: values.categoryId,
          tags: tagList,
          note: values.note.trim() || undefined,
          imageIds,
          thumbKey,
          expectedDays: days,
          updatedAt: now,
        })
        navigate(`/items/${id}`)
      } else {
        const item: Item = {
          id: generateId(),
          name: values.name.trim(),
          purchasePrice: price,
          purchaseDate: values.purchaseDate,
          categoryId: values.categoryId,
          tags: tagList,
          note: values.note.trim() || undefined,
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
      setFormError(t('form.saveFailed'))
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
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <p className="mb-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">{t('form.image')}</p>
            <div className="flex flex-wrap gap-2">
              {imageIds.length === 0 && (
                <ItemImage
                  thumbKey={thumbKey}
                  name={nameValue}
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
            value={nameValue}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder={t('form.namePlaceholder')}
            error={errors.name?.message}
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
              placeholder={t('form.pricePlaceholder')}
              error={errors.purchasePrice?.message}
              {...register('purchasePrice')}
            />
            <Input
              id="date"
              label={t('form.purchaseDate')}
              type="date"
              max={todayIso()}
              error={errors.purchaseDate?.message}
              {...register('purchaseDate')}
            />
          </div>
          <Select
            id="category"
            label={t('form.category')}
            value={categoryId}
            onChange={(e) => {
              setValue('categoryId', e.target.value, { shouldValidate: true })
              setCategoryManual(true)
            }}
            options={categories.map((c) => ({
              value: c.id,
              label: categoryLabel(c.name, t),
            }))}
            error={errors.categoryId?.message}
          />
          <Input
            id="expectedDays"
            label={t('form.expectedDays')}
            type="number"
            min={1}
            error={errors.expectedDays?.message}
            {...register('expectedDays')}
          />
          <Input
            id="tags"
            label={t('form.tags')}
            placeholder={t('form.tagsPlaceholder')}
            {...register('tags')}
          />
          <Textarea
            id="note"
            label={t('form.note')}
            placeholder={t('form.notePlaceholder')}
            {...register('note')}
          />

          {(formError || errors.root) && (
            <p className="text-sm text-red-500">{formError || errors.root?.message}</p>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? t('form.saving') : isEdit ? t('form.saveEdit') : t('form.saveAdd')}
          </Button>
        </form>
      </Card>
    </div>
  )
}
