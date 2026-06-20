import { useEffect } from 'react'
import { Outlet, useParams } from '@tanstack/react-router'
import { useWatchlistStore } from '@/stores/watchlist'

export function SymbolRoute() {
  const { symbol } = useParams({ strict: false }) as { symbol: string }
  const rememberStock = useWatchlistStore((state) => state.rememberStock)

  useEffect(() => {
    rememberStock({ symbol, name: null, industry: null })
  }, [rememberStock, symbol])

  return (
    <div key={symbol} className="mx-auto max-w-7xl">
      <Outlet />
    </div>
  )
}
