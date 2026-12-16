import type { CompanyReviewPage, CompanyReviewQuery, CompanyReviewSummary } from './types'

/**
 * A small typed client for the Storefront API's company review endpoints.
 *
 * It runs on the server, in React Server Components, so the reviews are in the HTML
 * that search engines and AI assistants read. Next.js caches each response for an hour.
 */

const BASE_URL = 'https://api.widget.cevoid.com/v1'
const REVALIDATE_SECONDS = 60 * 60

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

interface Envelope<T> {
  data: T
  has_more?: boolean
  next_cursor?: string | null
}

type Params = Record<string, string | number | boolean | undefined>

async function get<T>(path: string, params: Params = {}): Promise<Envelope<T>> {
  const publishableKey = process.env.CEVOID_PUBLISHABLE_KEY
  if (!publishableKey) {
    throw new Error('Set CEVOID_PUBLISHABLE_KEY in .env (see .env.example)')
  }

  const url = new URL(BASE_URL + path)
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value))
  }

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

/** GET /company-reviews/summary: the average rating, counts and question summaries. */
export async function getCompanyReviewSummary(market?: string): Promise<CompanyReviewSummary> {
  const { data } = await get<CompanyReviewSummary>('/company-reviews/summary', { market })
  return data
}

/** GET /company-reviews: one page of published company reviews. */
export async function listCompanyReviews(query: CompanyReviewQuery = {}) {
  const { data, has_more, next_cursor } = await get<CompanyReviewPage>('/company-reviews', {
    sort: query.sort,
    rating: query.rating,
    verified: query.verified,
    limit: query.limit,
    cursor: query.cursor,
    market: query.market
  })
  return { ...data, nextCursor: has_more ? (next_cursor ?? null) : null }
}
