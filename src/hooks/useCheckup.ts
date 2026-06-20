import { useQuery } from '@tanstack/react-query'
import { getCheckup } from '@/api/checkup'

export function useCheckup(symbol: string) {
  return useQuery({
    queryKey: ['checkup', symbol],
    queryFn: () => getCheckup(symbol),
    enabled: Boolean(symbol),
    placeholderData: undefined,
  })
}
