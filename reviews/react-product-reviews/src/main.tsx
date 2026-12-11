import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { CevoidApiError } from './reviews'
import './page.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Reviews change slowly, and the Storefront API caches them too.
      staleTime: 60_000,
      // Retry network and server errors, not a bad key or an unknown product.
      retry: (failureCount, error) => failureCount < 2 && !(error instanceof CevoidApiError && error.status < 500)
    }
  }
})

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>
)
