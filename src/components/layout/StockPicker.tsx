import { useMemo, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import type { StockSearchItem } from '@/api/types'
import { useDebounce } from '@/hooks/useDebounce'
import { useStockSearch } from '@/hooks/useStock'
import { cn } from '@/lib/cn'
import { useWatchlistStore } from '@/stores/watchlist'

export function StockPicker({ onPick }: { onPick?: () => void }) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const debounced = useDebounce(query, 300)
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)
  const search = useStockSearch(debounced, 20)
  const suggestions = useMemo(() => search.data ?? [], [search.data])
  const rememberStock = useWatchlistStore((state) => state.rememberStock)

  const pick = (item: StockSearchItem) => {
    setQuery('')
    rememberStock(item)
    onPick?.()
    void navigate({ to: '/$symbol/overview', params: { symbol: item.symbol } })
  }

  return (
    <div ref={containerRef} className="relative">
      <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input
        className="pl-9"
        placeholder="搜索股票"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setActiveIndex(0)
        }}
        onKeyDown={(event) => {
          if (!suggestions.length) return
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            setActiveIndex((value) => Math.min(value + 1, suggestions.length - 1))
          }
          if (event.key === 'ArrowUp') {
            event.preventDefault()
            setActiveIndex((value) => Math.max(value - 1, 0))
          }
          if (event.key === 'Enter') {
            event.preventDefault()
            pick(suggestions[activeIndex])
          }
        }}
      />
      {query.trim() && (
        <div className="absolute z-30 mt-2 max-h-72 w-full overflow-auto rounded-lg border border-slate-300 bg-white p-1 shadow-[0_18px_40px_rgba(15,23,42,0.18)]">
          {search.isLoading && <div className="px-3 py-2 text-sm text-muted-foreground">搜索中...</div>}
          {!search.isLoading && suggestions.length === 0 && (
            <div className="px-3 py-2 text-sm text-muted-foreground">未找到匹配股票</div>
          )}
          {suggestions.map((item, index) => (
            <button
              key={item.symbol}
              type="button"
              className={cn(
                'flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm',
                index === activeIndex ? 'bg-primary/10 text-primary' : 'bg-white text-muted-foreground hover:bg-muted',
              )}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => pick(item)}
            >
              <span>
                <span className="text-foreground">{item.name ?? item.symbol}</span>
                <span className="ml-2 font-mono text-xs">{item.symbol}</span>
              </span>
              <span className="text-xs">{item.market}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
