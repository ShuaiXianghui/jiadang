import { cn } from '@/lib/utils'
import type { ItemStatus } from '@/types'
import { useI18n } from '@/i18n'

const statusKeys: Record<ItemStatus, string> = {
  active: 'status.active',
  retired: 'status.retired',
  sold: 'status.sold',
}

const statusClasses: Record<ItemStatus, string> = {
  active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  retired: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  sold: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
}

export function StatusBadge({ status }: { status: ItemStatus }) {
  const { t } = useI18n()
  return (
    <span className={cn('inline-flex rounded-full px-2 py-0.5 text-xs font-medium', statusClasses[status])}>
      {t(statusKeys[status])}
    </span>
  )
}

export function Badge({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600',
        'dark:bg-zinc-800 dark:text-zinc-300',
        className,
      )}
    >
      {children}
    </span>
  )
}
