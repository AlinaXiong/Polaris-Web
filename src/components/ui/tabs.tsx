import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type TabsListProps<T extends string> = {
  value: T
  onValueChange: (value: T) => void
  items: Array<{ value: T; label: ReactNode }>
  className?: string
}

export function TabsList<T extends string>({ value, onValueChange, items, className }: TabsListProps<T>) {
  return (
    <div className={cn('inline-flex rounded-lg border border-border bg-white/80 p-1 shadow-inner', className)}>
      {items.map((item) => (
        <button
          key={item.value}
          className={cn(
            'rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors',
            value === item.value && 'bg-primary text-primary-foreground shadow-sm',
          )}
          onClick={() => onValueChange(item.value)}
          type="button"
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
