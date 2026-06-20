import { useQuery } from '@tanstack/react-query'
import { getQuote } from '@/api/stocks'

export function useQuote(symbol: string, period: string, withMa: boolean) {
  return useQuery({
    queryKey: ['quote', symbol, period, withMa],
    queryFn: () => getQuote(symbol, period, withMa),
    enabled: Boolean(symbol),
    placeholderData: undefined,
  })
}
