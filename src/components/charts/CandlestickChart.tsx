import { useEffect, useRef, useState } from 'react'
import {
  CandlestickSeries,
  ColorType,
  createChart,
  HistogramSeries,
  LineSeries,
  type IChartApi,
} from 'lightweight-charts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TabsList } from '@/components/ui/tabs'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useQuote } from '@/hooks/useQuote'

const periods = ['3M', '6M', '1Y', '3Y', '5Y'] as const
type Period = (typeof periods)[number]
type MaKey = 'ma5' | 'ma20' | 'ma60'

const maOptions: Array<{ key: MaKey; label: string; color: string }> = [
  { key: 'ma5', label: 'MA5', color: '#2563eb' },
  { key: 'ma20', label: 'MA20', color: '#f59e0b' },
  { key: 'ma60', label: 'MA60', color: '#7c3aed' },
]

export function CandlestickChart({ symbol }: { symbol: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const [period, setPeriod] = useState<Period>('1Y')
  const [visibleMa, setVisibleMa] = useState<Record<MaKey, boolean>>({
    ma5: true,
    ma20: true,
    ma60: false,
  })
  const quote = useQuote(symbol, period, true)

  useEffect(() => {
    if (!containerRef.current || !quote.data) return

    const chart = createChart(containerRef.current, {
      autoSize: true,
      height: 420,
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#64748b',
      },
      grid: {
        vertLines: { color: 'rgba(15,23,42,0.07)' },
        horzLines: { color: 'rgba(15,23,42,0.07)' },
      },
      rightPriceScale: { borderColor: 'rgba(15,23,42,0.12)' },
      timeScale: { borderColor: 'rgba(15,23,42,0.12)' },
    })
    chartRef.current = chart

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#ef4444',
      downColor: '#16a34a',
      borderVisible: false,
      wickUpColor: '#ef4444',
      wickDownColor: '#16a34a',
    })
    candleSeries.setData(quote.data.bars)

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: '',
      color: 'rgba(100,116,139,0.25)',
    })
    volumeSeries.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } })
    volumeSeries.setData(
      quote.data.bars.map((bar) => ({
        time: bar.time,
        value: bar.volume,
        color: bar.close >= bar.open ? 'rgba(239,68,68,0.32)' : 'rgba(22,163,74,0.32)',
      })),
    )

    maOptions.forEach((option) => {
      if (!visibleMa[option.key]) return
      const line = chart.addSeries(LineSeries, {
        color: option.color,
        lineWidth: 1,
        priceLineVisible: false,
        lastValueVisible: false,
      })
      line.setData(
        quote.data.bars
          .map((bar, index) => ({ time: bar.time, value: quote.data[option.key][index] }))
          .filter((point): point is { time: string; value: number } => typeof point.value === 'number'),
      )
    })

    chart.timeScale().fitContent()
    return () => {
      chart.remove()
      if (chartRef.current === chart) {
        chartRef.current = null
      }
    }
  }, [quote.data, visibleMa])

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>K 线行情</CardTitle>
        <div className="flex flex-wrap items-center gap-3">
          <TabsList
            value={period}
            onValueChange={setPeriod}
            items={periods.map((item) => ({ value: item, label: item }))}
          />
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {maOptions.map((option) => (
              <label key={option.key} className="flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={visibleMa[option.key]}
                  onChange={(event) =>
                    setVisibleMa((value) => ({ ...value, [option.key]: event.target.checked }))
                  }
                />
                {option.label}
              </label>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative min-h-[420px]">
          {quote.isLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <LoadingSpinner className="h-8 w-8" />
            </div>
          )}
          <div ref={containerRef} className="h-[420px] w-full" />
        </div>
      </CardContent>
    </Card>
  )
}
