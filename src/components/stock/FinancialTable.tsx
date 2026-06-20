import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { FinancialStatementResponse } from '@/api/types'
import { formatNumber, toCsv } from '@/lib/format'

type FinancialTableProps = {
  title: string
  data: FinancialStatementResponse
  filename: string
}

export function FinancialTable({ title, data, filename }: FinancialTableProps) {
  const exportCsv = () => {
    toCsv(filename, [
      ['科目', ...data.periods],
      ...data.items.map((item) => [item.name, ...item.values.map((value) => formatNumber(value))]),
    ])
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{title}</CardTitle>
        <Button variant="outline" size="sm" onClick={exportCsv}>
          <Download className="h-4 w-4" />
          下载 CSV
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow>
                <TableHead className="sticky left-0 z-10 min-w-40 bg-card">科目</TableHead>
                {data.periods.map((period) => (
                  <TableHead key={period} className="text-right">
                    {period}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((item) => (
                <TableRow key={item.name}>
                  <TableCell className="sticky left-0 z-10 bg-card font-medium">{item.name}</TableCell>
                  {item.values.map((value, index) => (
                    <TableCell
                      key={`${item.name}-${data.periods[index]}`}
                      className="text-right font-mono tabular-nums"
                    >
                      {formatNumber(value)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
