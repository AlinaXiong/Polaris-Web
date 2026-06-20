import { Link } from '@tanstack/react-router'
import {
  BarChart3,
  BookOpenText,
  LayoutDashboard,
  Newspaper,
  SearchCheck,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/cn'

const moduleTabs = [
  { path: 'overview', label: '概览', icon: LayoutDashboard, implemented: true },
  { path: 'financials', label: '财务', icon: BarChart3, implemented: true },
  { path: 'checkup', label: '体检', icon: SearchCheck, implemented: true },
  { path: 'mdna', label: 'MD&A', icon: BookOpenText, week: 3 },
  { path: 'peers', label: '同业', icon: Users, week: 4 },
  { path: 'news', label: '公告', icon: Newspaper, implemented: true },
] as const

type ModuleTabsProps = {
  symbol: string
  section: string
}

export function ModuleTabs({ symbol, section }: ModuleTabsProps) {
  return (
    <nav className="mb-4 flex min-w-0 items-center gap-1 overflow-x-auto border-b border-border">
      {moduleTabs.map((item) => {
        const Icon = item.icon
        const active = section === item.path
        return (
          <Link
            key={item.path}
            to={`/$symbol/${item.path}`}
            params={{ symbol }}
            className={cn(
              'group -mb-px inline-flex h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-sm transition',
              active
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground',
            )}
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
            {'week' in item && (
              <Badge className="h-4 px-1 text-[10px] leading-none">W{item.week}</Badge>
            )}
          </Link>
        )
      })}
    </nav>
  )
}
