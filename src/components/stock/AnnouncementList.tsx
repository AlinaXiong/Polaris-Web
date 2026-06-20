import { ExternalLink, FileText } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { AnnouncementItem } from '@/api/types'

type AnnouncementListProps = {
  items: AnnouncementItem[]
  title?: string
  compact?: boolean
}

export function AnnouncementList({ items, title = '最新公告', compact = false }: AnnouncementListProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" />
          {title}
        </CardTitle>
        <span className="text-xs text-muted-foreground">{items.length} 条</span>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            暂无公告。点击左侧“立即同步”后会自动拉取最近公告。
          </div>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-white">
            {items.map((item) => (
              <a
                key={`${item.ann_date}-${item.title}`}
                className="grid gap-2 px-3 py-3 text-sm transition hover:bg-primary/5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                href={item.url ?? '#'}
                target="_blank"
                rel="noreferrer"
              >
                <span className="min-w-0">
                  <span className={compact ? 'line-clamp-1 font-medium' : 'line-clamp-2 font-medium'}>
                    {item.title}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>{item.ann_date}</span>
                    {item.doc_type && <span>{formatDocType(item.doc_type)}</span>}
                  </span>
                </span>
                <span className="flex items-center justify-end gap-2 text-xs text-muted-foreground">
                  查看
                  <ExternalLink className="h-3.5 w-3.5" />
                </span>
              </a>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function formatDocType(value: string) {
  const map: Record<string, string> = {
    annual_report: '年报',
    semi_annual_report: '半年报',
    quarterly_report: '季报',
    prospectus: '招股书',
    announcement: '公告',
  }
  return map[value] ?? value
}
