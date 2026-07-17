import { useEffect, useState } from 'react'
import { getImageUrl } from '@/lib/image'
import { getThumbnailPreset, suggestThumbKey } from '@/lib/thumbnails'
import { cn } from '@/lib/utils'

export function ItemImage({
  imageId,
  thumbKey,
  name,
  className,
  alt = '',
  iconSize = 'md',
}: {
  imageId?: string | null
  thumbKey?: string | null
  /** 无 thumbKey 时用名称猜测 */
  name?: string
  className?: string
  alt?: string
  iconSize?: 'sm' | 'md' | 'lg' | 'xl'
}) {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    if (!imageId) {
      setUrl(null)
      return
    }
    getImageUrl(imageId).then((u) => {
      if (!cancelled) setUrl(u)
    })
    return () => {
      cancelled = true
    }
  }, [imageId])

  if (url) {
    return <img src={url} alt={alt} className={cn('object-cover', className)} />
  }

  const key = thumbKey || (name ? suggestThumbKey(name) : 'package')
  const preset = getThumbnailPreset(key)
  const Icon = preset.icon
  const iconCls = {
    sm: 'h-5 w-5',
    md: 'h-7 w-7',
    lg: 'h-10 w-10',
    xl: 'h-14 w-14',
  }[iconSize]

  return (
    <div
      className={cn(
        'flex items-center justify-center bg-gradient-to-br',
        preset.bg,
        className,
      )}
      title={preset.label}
      role="img"
      aria-label={alt || preset.label}
    >
      <Icon className={cn(iconCls, preset.iconClass, 'drop-shadow-sm')} strokeWidth={1.75} />
    </div>
  )
}
