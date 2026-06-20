import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/lib/cn'

type SheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  children: ReactNode
  className?: string
}

export function Sheet({ open, onOpenChange, title, children, className }: SheetProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm">
      <button aria-label="关闭抽屉" className="absolute inset-0" type="button" onClick={() => onOpenChange(false)} />
      <aside className={cn('relative h-full w-80 max-w-[86vw] border-r border-border bg-card p-4 shadow-[10px_0_30px_rgba(15,23,42,0.08)]', className)}>
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="font-semibold">{title}</h2>}
          <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} aria-label="关闭">
            <X className="h-4 w-4" />
          </Button>
        </div>
        {children}
      </aside>
    </div>
  )
}
