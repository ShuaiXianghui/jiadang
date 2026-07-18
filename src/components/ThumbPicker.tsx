import { groupThumbnails, type ThumbnailPreset } from '@/lib/thumbnails'
import { cn } from '@/lib/utils'
import { useI18n } from '@/i18n'

export function ThumbPicker({
  value,
  onChange,
}: {
  value: string
  onChange: (key: string) => void
}) {
  const groups = groupThumbnails()
  const { t } = useI18n()

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {t('thumbPicker.title')}
        <span className="ml-1 font-normal text-zinc-400">{t('thumbPicker.hint')}</span>
      </p>
      {[...groups.entries()].map(([group, presets]) => (
        <div key={group}>
          <p className="mb-1.5 text-xs text-zinc-400">{t(`category.${group}` as Parameters<typeof t>[0])}</p>
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => (
              <ThumbOption
                key={p.key}
                preset={p}
                selected={value === p.key}
                onSelect={() => onChange(p.key)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function ThumbOption({
  preset,
  selected,
  onSelect,
}: {
  preset: ThumbnailPreset
  selected: boolean
  onSelect: () => void
}) {
  const Icon = preset.icon
  return (
    <button
      type="button"
      onClick={onSelect}
      title={preset.label}
      className={cn(
        'flex flex-col items-center gap-1 rounded-xl p-1 transition',
        selected ? 'ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-zinc-900' : 'opacity-80 hover:opacity-100',
      )}
    >
      <div
        className={cn(
          'flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br shadow-sm',
          preset.bg,
        )}
      >
        <Icon className={cn('h-5 w-5', preset.iconClass)} strokeWidth={1.75} />
      </div>
      <span className="text-[10px] text-zinc-500">{preset.label}</span>
    </button>
  )
}
