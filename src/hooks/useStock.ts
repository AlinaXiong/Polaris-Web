import { useQuery } from '@tanstack/react-query'
import { getAnnouncements, getDataStatus, getStock, searchStocks } from '@/api/stocks'

export function useStock(symbol: string) {
  return useQuery({
    queryKey: ['stock', symbol],
    queryFn: () => getStock(symbol),
    enabled: Boolean(symbol),
    placeholderData: undefined,
  })
}

export function useStockSearch(query: string, limit = 20) {
  return useQuery({
    queryKey: ['stock-search', query, limit],
    queryFn: () => searchStocks(query, limit),
    enabled: query.trim().length > 0,
    staleTime: 60 * 60 * 1000,
  })
}

export function useDataStatus(symbol: string) {
  return useQuery({
    queryKey: ['data-status', symbol],
    queryFn: () => getDataStatus(symbol),
    enabled: Boolean(symbol),
    staleTime: 30_000,
  })
}

export function useAnnouncements(symbol: string, limit = 10) {
  return useQuery({
    queryKey: ['announcements', symbol, limit],
    queryFn: () => getAnnouncements(symbol, limit),
    enabled: Boolean(symbol),
  })
}
