import { useParams } from '@tanstack/react-router'
import { AnnouncementList } from '@/components/stock/AnnouncementList'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAnnouncements, useStock } from '@/hooks/useStock'

export function NewsPage() {
  const { symbol } = useParams({ from: '/$symbol/news' })
  const stock = useStock(symbol)
  const announcements = useAnnouncements(symbol, 50)

  if (announcements.isPending || announcements.isFetching) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-20" />
        <Skeleton className="h-96" />
      </div>
    )
  }

  if (announcements.isError) {
    return (
      <Card>
        <CardContent className="p-6">
          <h1 className="text-lg font-semibold">公告暂不可用</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            请先同步 {stock.data?.name ?? symbol} 的数据，或稍后重试。
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">{stock.data?.name ?? symbol} 公告</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          来自巨潮资讯/交易所公告源，点击标题可在新窗口打开原文。
        </p>
      </div>
      <AnnouncementList title="公告列表" items={announcements.data ?? []} />
    </div>
  )
}
