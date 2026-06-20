import { Check, Plus, Star, Trash2 } from 'lucide-react'
import { useMemo } from 'react'
import { useQueries } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getStock } from '@/api/stocks'
import type { StockDetail } from '@/api/types'
import { cn } from '@/lib/cn'
import { compactStockName, hasStockNamePadding, useWatchlistStore } from '@/stores/watchlist'

type WatchlistPanelProps = {
  currentStock: StockDetail
}

export function WatchlistPanel({ currentStock }: WatchlistPanelProps) {
  const navigate = useNavigate()
  const watchlist = useWatchlistStore((state) => state.watchlist)
  const toggleStock = useWatchlistStore((state) => state.toggleStock)
  const removeStock = useWatchlistStore((state) => state.removeStock)
  const isWatched = useWatchlistStore((state) => state.isWatched)
  const currentWatched = isWatched(currentStock.symbol)
  const symbolsNeedingDetails = useMemo(
    () =>
      watchlist
        .filter((item) => !item.name || !item.industry || hasStockNamePadding(item.name))
        .map((item) => item.symbol),
    [watchlist],
  )
  const detailQueries = useQueries({
    queries: symbolsNeedingDetails.map((symbol) => ({
      queryKey: ['stock', symbol],
      queryFn: () => getStock(symbol),
      staleTime: 60 * 60 * 1000,
    })),
  })
  const detailsBySymbol = new Map(
    detailQueries
      .map((query) => query.data)
      .filter((stock): stock is StockDetail => Boolean(stock))
      .map((stock) => [stock.symbol, stock]),
  )

  const openStock = (symbol: string) => {
    void navigate({ to: '/$symbol/overview', params: { symbol } })
  }

  return (
    <Card className="h-full border-primary/10">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle className="flex items-center gap-2">
          <Star className="h-4 w-4 text-polaris" />
          自选股票
        </CardTitle>
        <Button
          size="sm"
          variant={currentWatched ? 'secondary' : 'default'}
          onClick={() => toggleStock(currentStock)}
        >
          {currentWatched ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {currentWatched ? '已收藏' : '收藏当前'}
        </Button>
      </CardHeader>
      <CardContent>
        {watchlist.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-white/60 p-4 text-sm text-muted-foreground">
            还没有收藏股票。搜索到公司后，点击“收藏当前”即可固定在概览页。
          </div>
        ) : (
          <div className="max-h-72 space-y-2 overflow-auto pr-1">
            {watchlist.map((item) => {
              const active = item.symbol === currentStock.symbol
              const detail = active ? currentStock : detailsBySymbol.get(item.symbol)
              const name = compactStockName(detail?.name ?? item.name) ?? item.symbol
              const industry = detail?.industry ?? item.industry
              return (
                <div
                  key={item.symbol}
                  className={cn(
                    'flex items-center gap-2 rounded-lg border border-border bg-white/75 p-2 transition',
                    active && 'border-primary/30 bg-primary/5',
                  )}
                >
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-left"
                    onClick={() => openStock(item.symbol)}
                  >
                    <div className="truncate text-sm font-medium">{name}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-mono">{item.symbol}</span>
                      {industry && <span>{industry}</span>}
                    </div>
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`取消收藏 ${item.symbol}`}
                    onClick={() => removeStock(item.symbol)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
