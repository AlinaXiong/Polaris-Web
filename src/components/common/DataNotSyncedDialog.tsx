import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { useStartSync, useSyncTask } from '@/hooks/useSyncTask'
import { useUiStore } from '@/stores/ui'

export function DataNotSyncedDialog() {
  const [taskId, setTaskId] = useState<string | null>(null)
  const detail = useUiStore((state) => state.dataNotSynced)
  const setDetail = useUiStore((state) => state.setDataNotSynced)
  const queryClient = useQueryClient()
  const syncMutation = useStartSync(detail?.symbol ?? '')
  const taskQuery = useSyncTask(taskId)
  const task = taskQuery.data

  useEffect(() => {
    const timer = window.setTimeout(() => setTaskId(null), 0)
    return () => window.clearTimeout(timer)
  }, [detail?.message, detail?.symbol])

  useEffect(() => {
    if (task?.status === 'done') {
      const timer = window.setTimeout(() => {
        toast.success('同步完成，正在刷新数据')
        void queryClient.invalidateQueries()
        setDetail(null)
        setTaskId(null)
      }, 0)

      return () => window.clearTimeout(timer)
    }
    if (task?.status === 'failed') {
      toast.error(task.message)
    }
  }, [queryClient, setDetail, task?.message, task?.status])

  const start = async () => {
    if (!detail?.symbol) return
    const result = await syncMutation.mutateAsync(false)
    setTaskId(result.task_id)
  }

  return (
    <Dialog open={Boolean(detail)} onOpenChange={(open) => !open && setDetail(null)} title="数据尚未同步">
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {detail?.symbol
            ? `当前股票 ${detail.symbol} 缺少本地数据，可以先发起同步任务。`
            : '当前股票缺少本地数据，可以先发起同步任务。'}
        </p>
        {task && (
          <div className="space-y-2">
            <Progress value={task.progress} />
            <p className="text-xs text-muted-foreground">{task.message}</p>
          </div>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDetail(null)}>
            稍后
          </Button>
          <Button onClick={start} disabled={syncMutation.isPending || task?.status === 'running'}>
            立即同步
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
