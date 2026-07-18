import { PackageOpen } from 'lucide-react'
import type { ReactNode } from 'react'
import { useI18n } from '@/i18n'

export function Empty({
  title,
  description,
  action,
}: {
  title?: string
  description?: string
  action?: ReactNode
}) {
  const { t } = useI18n()
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-zinc-800">
        <PackageOpen className="h-7 w-7 text-zinc-400" />
      </div>
      <div>
        <p className="font-medium text-zinc-800 dark:text-zinc-100">{title ?? t('empty.default')}</p>
        {description && (
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}
