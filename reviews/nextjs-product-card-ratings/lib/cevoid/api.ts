import type { ProductRating, ProductRatingsResponse } from './types'

/**
 * A small client for the Storefront API's ratings endpoint.
 *
 * It runs on the server, in React Server Components, so the ratings are in the HTML that
 * shoppers, search engines and AI assistants get. Next.js caches each response for an hour.
 */

const BASE_URL = 'https://api.widget.cevoid.com/v1'
const REVALIDATE_SECONDS = 60 * 60
/** The most references one ratings request takes. */
const MAX_REFS_PER_REQUEST = 100

export class CevoidApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly requestId?: string
  ) {
    super(message)
    this.name = 'CevoidApiError'
  }
}

async function fetchRatings(refs: string[]): Promise<ProductRatingsResponse> {
  const publishableKey = process.env.CEVOID_PUBLISHABLE_KEY
  if (!publishableKey) {
    throw new Error('Set CEVOID_PUBLISHABLE_KEY in .env (see .env.example)')
  }

  const url = new URL(`${BASE_URL}/product-reviews/ratings`)
  url.searchParams.set('product_refs', refs.join(','))

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${publishableKey}`, Accept: 'application/json' },
    next: { revalidate: REVALIDATE_SECONDS }
  })

  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new CevoidApiError(
      response.status,
      body.code ?? 'unknown_error',
      body.message ?? response.statusText,
      body.request_id
    )
  }
  return response.json()
}

/**
 * GET /product-reviews/ratings: the star rating of every product on a page, in one request
 * per 100 products. Returns a map from each reference you sent (a SKU here) to its rating.
 * A reference that matches no product in Cevoid is left out of the map.
 */
export async function getProductRatings(refs: string[]): Promise<Map<string, ProductRating>> {
  const unique = [...new Set(refs)]
  const chunks: string[][] = []
  for (let i = 0; i < unique.length; i += MAX_REFS_PER_REQUEST) {
    chunks.push(unique.slice(i, i + MAX_REFS_PER_REQUEST))
  }

  const responses = await Promise.all(chunks.map(fetchRatings))

  const ratings = new Map<string, ProductRating>()
  for (const { data } of responses) {
    for (const rating of data) {
      for (const ref of rating.product_refs) ratings.set(ref, rating)
    }
  }
  return ratings
}
