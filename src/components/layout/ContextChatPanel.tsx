import { useMemo, useState } from 'react'
import { Bot, PanelRightClose, Send, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

const sectionLabels: Record<string, string> = {
  overview: '概览',
  financials: '财务',
  checkup: '体检',
  mdna: 'MD&A',
  peers: '同业',
  news: '公告',
  ask: '问数',
  watchlist: '自选',
  market: '市场概况',
}

type ContextChatPanelProps = {
  symbol: string
  section: string
  onClose: () => void
}

export function ContextChatPanel({ symbol, section, onClose }: ContextChatPanelProps) {
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: '我会带着当前页面上下文回答。先问市场、财报、估值、公告或异常点都可以。',
    },
  ])
  const sectionLabel = sectionLabels[section] ?? section
  const suggestions = useMemo(
    () =>
      section === 'market'
        ? [
            '今天中国市场整体情绪怎么样？',
            '现在更应该关注哪些板块变化？',
            '从市场首页怎么筛出值得跟踪的股票？',
          ]
        : [
            `${symbol} 最近一个季度的核心变化是什么？`,
            '这张表里最值得关注的指标是哪几个？',
            '有没有需要进一步核验的风险点？',
          ],
    [section, symbol],
  )

  const send = (content: string) => {
    const question = content.trim()
    if (!question) return
    setDraft('')
    setMessages((value) => [
      ...value,
      { role: 'user', content: question },
      {
        role: 'assistant',
        content: `已收到。后续会把「${symbol} / ${sectionLabel}」上下文一起发给投研 Agent；当前先保留模块内对话入口。`,
      },
    ])
  }

  return (
    <aside className="flex h-full flex-col bg-white/95 backdrop-blur-xl">
      <div className="border-b border-border p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Bot className="h-4 w-4 text-primary" />
              智能小北
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {symbol} · {sectionLabel}
            </div>
          </div>
          <Button variant="ghost" size="icon" aria-label="关闭智能小北" onClick={onClose}>
            <PanelRightClose className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-auto p-4">
        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}`}
            className={cn(
              'rounded-lg border px-3 py-2 text-sm leading-6',
              message.role === 'user'
                ? 'border-primary/20 bg-primary/10 text-primary'
                : 'border-border bg-white text-foreground',
            )}
          >
            {message.content}
          </div>
        ))}
      </div>

      <div className="border-t border-border p-4">
        <div className="mb-3 space-y-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              className="flex w-full items-start gap-2 rounded-lg border border-border bg-white/70 px-3 py-2 text-left text-xs text-muted-foreground transition hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
              onClick={() => send(suggestion)}
            >
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{suggestion}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <textarea
            className="min-h-20 flex-1 resize-none rounded-lg border border-input bg-white px-3 py-2 text-sm text-foreground shadow-inner shadow-slate-100 placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-ring/20"
            placeholder="问一下当前页面..."
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault()
                send(draft)
              }
            }}
          />
          <Button size="icon" aria-label="发送问题" onClick={() => send(draft)}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </aside>
  )
}
