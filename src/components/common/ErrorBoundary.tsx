import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

type ErrorBoundaryProps = {
  children: ReactNode
  resetKey?: string
}

type ErrorBoundaryState = {
  errorId: string | null
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { errorId: null }

  static getDerivedStateFromError() {
    return { errorId: crypto.randomUUID() }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Polaris UI crash', { error, info, errorId: this.state.errorId })
  }

  componentDidUpdate(previousProps: ErrorBoundaryProps) {
    if (this.state.errorId && previousProps.resetKey !== this.props.resetKey) {
      this.setState({ errorId: null })
    }
  }

  render() {
    if (this.state.errorId) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
          <Card className="max-w-md">
            <CardContent className="flex flex-col gap-3 p-6 text-center">
              <AlertTriangle className="mx-auto h-8 w-8 text-primary" />
              <h1 className="text-lg font-semibold">界面出现异常</h1>
              <p className="text-sm text-muted-foreground">错误 ID：{this.state.errorId}</p>
            </CardContent>
          </Card>
        </div>
      )
    }
    return this.props.children
  }
}
