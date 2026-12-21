import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import './index.css'
import SchedulePage from './pages/SchedulePage.jsx'
import { loadPageFonts } from './templates/fonts.js'

loadPageFonts()

const rootRoute = createRootRoute()

const scheduleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: SchedulePage,
})

// Add new pages to this list.
const router = createRouter({ routeTree: rootRoute.addChildren([scheduleRoute]) })
const queryClient = new QueryClient()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
