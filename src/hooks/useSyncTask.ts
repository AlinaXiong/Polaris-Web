import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { getSyncTask, startSync } from '@/api/sync'

export function useStartSync(symbol: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (full: boolean) => startSync(symbol, full),
    onSuccess: (task) => {
      toast.success('同步任务已提交')
      void queryClient.invalidateQueries({ queryKey: ['sync-task', task.task_id] })
    },
  })
}

export function useSyncTask(taskId: string | null) {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: ['sync-task', taskId],
    queryFn: () => getSyncTask(taskId ?? ''),
    enabled: Boolean(taskId),
    refetchInterval: (query) => {
      const status = query.state.data?.status
      return status === 'done' || status === 'failed' ? false : 1500
    },
    refetchIntervalInBackground: true,
    staleTime: 0,
    gcTime: 5 * 60 * 1000,
    meta: {
      onDone: () => queryClient.invalidateQueries(),
    },
  })
}
