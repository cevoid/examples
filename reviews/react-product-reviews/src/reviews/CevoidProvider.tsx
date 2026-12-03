import { createContext, type ReactNode, useContext, useMemo } from 'react'
import { type CevoidClient, createCevoidClient } from './api'

const CevoidContext = createContext<CevoidClient | null>(null)

/** Makes a Storefront API client with your publishable key available to the review components. */
export function CevoidProvider({ publishableKey, children }: { publishableKey: string; children: ReactNode }) {
  const client = useMemo(() => createCevoidClient({ publishableKey }), [publishableKey])
  return <CevoidContext.Provider value={client}>{children}</CevoidContext.Provider>
}

export function useCevoidClient(): CevoidClient {
  const client = useContext(CevoidContext)
  if (!client) throw new Error('useCevoidClient must be used inside <CevoidProvider>')
  return client
}
