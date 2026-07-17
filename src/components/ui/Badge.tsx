import { cn } from '@/lib/utils'
import type { ItemStatus } from '@/types'

const statusMap: Record<ItemStatus, { label: string; className: string }> = {
  active: {
    label: '服役中',
    className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  },
  retired: {
    label: '已退役',
    className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  },
  sold: {
    label: '已卖出',
    className: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
  },
}

export function StatusBadge({ status }: { status: ItemStatus }) {
  const conf = statusMap[status]
  return (
    <span className={cn('inline-flex rounded-full px-2 py-0.5 text-xs font-medium', conf.className)}>
      {conf.label}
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
