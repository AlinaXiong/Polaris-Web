import type { SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'h-10 rounded-lg border border-input bg-white px-3 text-sm text-foreground shadow-inner shadow-slate-100 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-ring/20',
        className,
      )}
      {...props}
    />
  )
}
