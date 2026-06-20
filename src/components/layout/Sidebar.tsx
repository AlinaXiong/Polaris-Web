import { useMemo } from 'react'
import { useQueries } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { Check, Plus, Star, Trash2 } from 'lucide-react'
import { DataStatus } from './DataStatus'
import { Disclaimer } from './Disclaimer'
import { getStock } from '@/api/stocks'
import type { StockDetail } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useStock } from '@/hooks/useStock'
import { cn } from '@/lib/cn'
import { compactStockName, hasStockNamePadding, useWatchlistStore } from '@/stores/watchlist'

type SidebarProps = {
  symbol?: string
  onNavigate?: () => void
}

export function Sidebar({ symbol, onNavigate }: SidebarProps) {
  const navigate = useNavigate()
  const stock = useStock(symbol ?? '')
  const watchlist = useWatchlistStore((state) => state.watchlist)
  const toggleStock = useWatchlistStore((state) => state.toggleStock)
  const removeStock = useWatchlistStore((state) => state.removeStock)
  const isWatched = useWatchlistStore((state) => state.isWatched)
  const currentWatched = symbol ? isWatched(symbol) : false
  const symbolsNeedingDetails = useMemo(
    () =>
      watchlist
        .filter((item) => !item.name || !item.industry || hasStockNamePadding(item.name))
        .map((item) => item.symbol),
    [watchlist],
  )
  const detailQueries = useQueries({
    queries: symbolsNeedingDetails.map((itemSymbol) => ({
      queryKey: ['stock', itemSymbol],
      queryFn: () => getStock(itemSymbol),
      staleTime: 60 * 60 * 1000,
    })),
  })
  const detailsBySymbol = new Map(
    detailQueries
      .map((query) => query.data)
      .filter((item): item is StockDetail => Boolean(item))
      .map((item) => [item.symbol, item]),
  )

  const openStock = (nextSymbol: string) => {
    onNavigate?.()
    void navigate({ to: '/$symbol/overview', params: { symbol: nextSymbol } })
  }

  return (
    <aside className="flex h-full w-80 flex-col border-r border-border bg-white">
      <div className="space-y-3 border-b border-border p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xl font-semibold">列表</div>
            <div className="mt-1 text-xs text-muted-foreground">自选与当前数据状态</div>
          </div>
          <Button
            size="sm"
            variant={currentWatched ? 'secondary' : 'default'}
            disabled={!stock.data}
            onClick={() => {
              if (stock.data) toggleStock(stock.data)
            }}
          >
            {currentWatched ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {currentWatched ? '已收藏' : '添加'}
          </Button>
        </div>
        {symbol ? (
          <DataStatus symbol={symbol} />
        ) : (
          <div className="rounded-lg border border-border bg-slate-50 px-3 py-3 text-sm text-muted-foreground">
            搜索或点击自选股票后，这里会显示当前股票的数据新鲜度。
          </div>
        )}
      </div>
      <div className="flex items-center justify-between px-4 pt-4">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Star className="h-4 w-4 text-polaris" />
          自选股票
        </div>
        <span className="text-xs text-muted-foreground">{watchlist.length}</span>
      </div>
      <Separator className="my-3" />
      <div className="flex-1 overflow-auto px-3 pb-3">
        {watchlist.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            顶部搜索股票后，点击“添加到自选”即可固定在左侧列表。
          </div>
        ) : (
          <div className="space-y-1">
            {watchlist.map((item) => {
              const detail = item.symbol === symbol ? stock.data : detailsBySymbol.get(item.symbol)
              const name = compactStockName(detail?.name ?? item.name) ?? item.symbol
              const industry = detail?.industry ?? item.industry
              const active = symbol !== undefined && item.symbol === symbol
              return (
                <div
                  key={item.symbol}
                  className={cn(
                    'group flex items-center gap-2 rounded-lg border border-transparent px-3 py-2 transition',
                    active ? 'border-primary/20 bg-primary/10' : 'hover:bg-muted',
                  )}
                >
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-left"
                    onClick={() => openStock(item.symbol)}
                  >
                    <div className="truncate text-sm font-semibold">{name}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-mono">{item.symbol}</span>
                      {industry ? <span className="truncate">{industry}</span> : <Skeleton className="h-3 w-12" />}
                    </div>
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 opacity-60 group-hover:opacity-100"
                    aria-label={`取消收藏 ${item.symbol}`}
                    onClick={() => removeStock(item.symbol)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )
            })}
          </div>
        )}
      </div>
      <Disclaimer />
    </aside>
  )
}
