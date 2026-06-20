import { Hammer } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

type PlaceholderProps = {
  week: number
  feature: string
}

export function Placeholder({ week, feature }: PlaceholderProps) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <Card className="w-full max-w-lg">
        <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Hammer className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-semibold">{feature}</h1>
            <p className="mt-2 text-sm text-muted-foreground">W{week} 实装，当前为统一占位页。</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
