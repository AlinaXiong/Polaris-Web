import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { RefreshCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useDataStatus } from '@/hooks/useStock'
import { useStartSync, useSyncTask } from '@/hooks/useSyncTask'
import { cn } from '@/lib/cn'

export function DataStatus({ symbol }: { symbol: string }) {
  const queryClient = useQueryClient()
  const status = useDataStatus(symbol)
  const syncMutation = useStartSync(symbol)
  const [taskId, setTaskId] = useState<string | null>(null)
  const taskQuery = useSyncTask(taskId)
  const task = taskQuery.data

  useEffect(() => {
    if (task?.status !== 'done') return

    const timer = window.setTimeout(() => {
      void queryClient.invalidateQueries()
      setTaskId(null)
    }, 0)

    return () => window.clearTimeout(timer)
  }, [queryClient, task?.status])

  const freshness = freshnessColor(status.data?.latest_quote_date)
  const startSync = async () => {
    const taskCreated = await syncMutation.mutateAsync(false)
    setTaskId(taskCreated.task_id)
  }

  return (
    <div className="rounded-lg border border-border bg-white/80 p-3 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium">数据状态</span>
        <span className={cn('h-2.5 w-2.5 rounded-full', freshness)} />
      </div>
      <div className="space-y-1 text-xs text-muted-foreground">
        <div>行情：{status.data?.latest_quote_date ?? '未同步'}</div>
        <div>财报：{status.data?.latest_report_date ?? '未同步'}</div>
      </div>
      {task && (
        <div className="mt-3 space-y-1">
          <Progress value={task.progress} />
          <p className="text-xs text-muted-foreground">{task.message}</p>
        </div>
      )}
      <Button className="mt-3 w-full" size="sm" onClick={startSync} disabled={syncMutation.isPending}>
        <RefreshCcw className="h-3.5 w-3.5" />
        立即同步
      </Button>
    </div>
  )
}

function freshnessColor(date: string | null | undefined) {
  if (!date) return 'bg-destructive'
  const diffDays = (Date.now() - new Date(date).getTime()) / 86_400_000
  if (diffDays < 1) return 'bg-emerald-400'
  if (diffDays < 7) return 'bg-yellow-400'
  return 'bg-destructive'
}
