import { type CSSProperties, type PointerEvent, useCallback } from 'react'
import { Outlet, useRouterState } from '@tanstack/react-router'
import { Bot, Menu, PanelRightOpen } from 'lucide-react'
import { Toaster } from 'sonner'
import { ContextChatPanel } from '@/components/layout/ContextChatPanel'
import { ModuleTabs } from '@/components/layout/ModuleTabs'
import { Sidebar } from '@/components/layout/Sidebar'
import { StockPicker } from '@/components/layout/StockPicker'
import { WorkspaceHeader } from '@/components/layout/WorkspaceHeader'
import { Button } from '@/components/ui/button'
import { DataNotSyncedDialog } from '@/components/common/DataNotSyncedDialog'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { cn } from '@/lib/cn'
import { useUiStore } from '@/stores/ui'

export function RootLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const pathParts = pathname.split('/').filter(Boolean)
  const hasStockContext = /^\d{6}$/.test(pathParts[0] ?? '')
  const symbol = hasStockContext ? pathParts[0] : undefined
  const section = hasStockContext ? (pathParts[1] ?? 'overview') : 'market'
  const mobileOpen = useUiStore((state) => state.mobileSidebarOpen)
  const setMobileOpen = useUiStore((state) => state.setMobileSidebarOpen)
  const assistantPanelOpen = useUiStore((state) => state.assistantPanelOpen)
  const assistantPanelWidth = useUiStore((state) => state.assistantPanelWidth)
  const setAssistantPanelOpen = useUiStore((state) => state.setAssistantPanelOpen)
  const setAssistantPanelWidth = useUiStore((state) => state.setAssistantPanelWidth)
  const layoutStyle = {
    '--assistant-panel-width': `${assistantPanelWidth}px`,
  } as CSSProperties

  const startAssistantResize = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      event.preventDefault()
      const startX = event.clientX
      const startWidth = assistantPanelWidth
      const previousCursor = document.body.style.cursor
      const previousUserSelect = document.body.style.userSelect

      document.body.style.cursor = 'col-resize'
      document.body.style.userSelect = 'none'

      const handleMove = (moveEvent: globalThis.PointerEvent) => {
        setAssistantPanelWidth(startWidth + startX - moveEvent.clientX)
      }
      const handleUp = () => {
        document.body.style.cursor = previousCursor
        document.body.style.userSelect = previousUserSelect
        window.removeEventListener('pointermove', handleMove)
      }

      window.addEventListener('pointermove', handleMove)
      window.addEventListener('pointerup', handleUp, { once: true })
    },
    [assistantPanelWidth, setAssistantPanelWidth],
  )

  return (
    <ErrorBoundary resetKey={pathname}>
      <div className="min-h-screen bg-background text-foreground" style={layoutStyle}>
        <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-white px-4 shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(true)}
            aria-label="打开侧边栏"
            className="lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex w-40 shrink-0 items-center gap-2 text-xl font-semibold">
            <span className="text-polaris">✦</span>
            <span>Polaris</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="mx-auto max-w-2xl">
              <StockPicker />
            </div>
          </div>
        </header>

        <div className="hidden h-[calc(100vh-4rem)] lg:fixed lg:inset-x-auto lg:bottom-0 lg:left-0 lg:top-16 lg:block">
          <Sidebar symbol={symbol} />
        </div>

        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button
              aria-label="关闭侧边栏"
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
              type="button"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative h-full">
              <Sidebar symbol={symbol} onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        )}

        <div
          className={cn(
            'pt-16 lg:pl-80',
            assistantPanelOpen && 'xl:pr-[var(--assistant-panel-width)]',
          )}
        >
          <main className="px-4 py-4 sm:px-6">
            <div key={symbol ?? 'market'} className="mx-auto max-w-5xl">
              {symbol && <WorkspaceHeader symbol={symbol} />}
              {symbol && <ModuleTabs symbol={symbol} section={section} />}
              <Outlet />
            </div>
          </main>
        </div>
        {assistantPanelOpen ? (
          <div
            className="fixed bottom-0 right-0 top-16 z-40 hidden border-l border-border shadow-[-10px_0_30px_rgba(15,23,42,0.06)] xl:block"
            style={{ width: assistantPanelWidth, height: 'calc(100vh - 4rem)' }}
          >
            <button
              type="button"
              aria-label="拖拽调整智能小北宽度"
              title="拖拽调整宽度"
              className="absolute inset-y-0 left-0 z-10 w-2 -translate-x-1 cursor-col-resize border-l border-transparent transition hover:border-primary/40 hover:bg-primary/10"
              onPointerDown={startAssistantResize}
            />
            <ContextChatPanel
              symbol={symbol ?? '中国市场'}
              section={section}
              onClose={() => setAssistantPanelOpen(false)}
            />
          </div>
        ) : (
          <Button
            className="hidden xl:fixed xl:bottom-5 xl:right-5 xl:z-30 xl:flex"
            onClick={() => setAssistantPanelOpen(true)}
          >
            <Bot className="h-4 w-4" />
            智能小北
            <PanelRightOpen className="h-4 w-4" />
          </Button>
        )}
        <DataNotSyncedDialog />
        <Toaster richColors position="top-right" theme="light" />
      </div>
    </ErrorBoundary>
  )
}
