import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function DropdownMenu({ children }: { children: ReactNode }) {
  return <div className="relative inline-block">{children}</div>
}

export function DropdownMenuContent({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('absolute right-0 z-30 mt-2 min-w-40 rounded-lg border border-border bg-popover p-1 shadow-xl', className)}>
      {children}
    </div>
  )
}

export function DropdownMenuItem({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn('flex w-full items-center rounded-md px-3 py-2 text-left text-sm hover:bg-muted', className)}
      {...props}
    />
  )
}

