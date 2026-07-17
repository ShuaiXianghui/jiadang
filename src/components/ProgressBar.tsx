import { cn } from '@/lib/utils'

export function ProgressBar({
  value,
  className,
}: {
  value: number
  className?: string
}) {
  const pct = Math.min(Math.max(value * 100, 0), 150)
  const over = value > 1

  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800', className)}>
      <div
        className={cn(
          'h-full rounded-full transition-all',
          over ? 'bg-emerald-500' : 'bg-sky-500',
        )}
        style={{ width: `${Math.min(pct, 100)}%` }}
      />
    </div>
  )
}
