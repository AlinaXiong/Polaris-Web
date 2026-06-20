import { createRoute, createRootRoute, createRouter } from '@tanstack/react-router'
import { RootLayout } from './__root'
import { IndexRoute } from './index'
import { OverviewPage } from './$symbol/overview'
import { FinancialsPage } from './$symbol/financials'
import { CheckupPage } from './$symbol/checkup'
import { MdnaPage } from './$symbol/mdna'
import { PeersPage } from './$symbol/peers'
import { NewsPage } from './$symbol/news'
import { AskPage } from './$symbol/ask'
import { WatchlistPage } from './$symbol/watchlist'
import { ChatPage } from './$symbol/chat'

const rootRoute = createRootRoute({
  component: RootLayout,
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: IndexRoute,
})

const overviewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '$symbol/overview',
  component: OverviewPage,
})

const financialsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '$symbol/financials',
  component: FinancialsPage,
})

const checkupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '$symbol/checkup',
  component: CheckupPage,
})

const mdnaRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '$symbol/mdna',
  component: MdnaPage,
})

const peersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '$symbol/peers',
  component: PeersPage,
})

const newsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '$symbol/news',
  component: NewsPage,
})

const askRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '$symbol/ask',
  component: AskPage,
})

const watchlistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '$symbol/watchlist',
  component: WatchlistPage,
})

const chatRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '$symbol/chat',
  component: ChatPage,
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  overviewRoute,
  financialsRoute,
  checkupRoute,
  mdnaRoute,
  peersRoute,
  newsRoute,
  askRoute,
  watchlistRoute,
  chatRoute,
])

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
