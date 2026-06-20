import { useEffect } from 'react'
import { useParams } from '@tanstack/react-router'
import { AnnouncementList } from '@/components/stock/AnnouncementList'
import { CandlestickChart } from '@/components/charts/CandlestickChart'
import { KPICard } from '@/components/stock/KPICard'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAnnouncements, useStock } from '@/hooks/useStock'
import { formatPercent } from '@/lib/format'
import { useWatchlistStore } from '@/stores/watchlist'

export function OverviewPage() {
  const { symbol } = useParams({ from: '/$symbol/overview' })
  const stock = useStock(symbol)
  const announcements = useAnnouncements(symbol, 10)
  const rememberStock = useWatchlistStore((state) => state.rememberStock)

  useEffect(() => {
    if (stock.data) rememberStock(stock.data)
  }, [rememberStock, stock.data])

  if (stock.isPending || stock.isFetching) {
    return (
      <div className="space-y-4">
        <div className="text-sm text-muted-foreground">正在加载 {symbol} 的股票数据...</div>
        <Skeleton className="h-28" />
        <Skeleton className="h-[480px]" />
      </div>
    )
  }

  if (stock.isError || !stock.data) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-2">
            <h1 className="text-lg font-semibold">本地数据尚未同步</h1>
            <p className="text-sm text-muted-foreground">
              暂时无法加载 {symbol} 的股票详情。请点击左侧“立即同步”，完成后页面会自动刷新。
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <CandlestickChart symbol={symbol} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard label="PE-TTM" value={stock.data.pe_ttm?.toFixed(2) ?? '—'} />
        <KPICard label="PB" value={stock.data.pb?.toFixed(2) ?? '—'} />
        <KPICard label="ROE" value={formatPercent(stock.data.roe_ttm)} />
        <KPICard label="股息率" value={formatPercent(stock.data.dividend_yield)} />
      </div>
      <AnnouncementList compact items={announcements.data ?? []} />
    </div>
  )
}
