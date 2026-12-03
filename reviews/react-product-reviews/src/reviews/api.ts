import type { ReviewPage, ReviewQuery, ReviewSummary } from './types'

/**
 * A small typed client for the Storefront API's review endpoints.
 *
 * It runs in the browser with a publishable key (cev_pk_...), which is safe to expose.
 * Never put a secret key (cev_sk_...) in frontend code.
 */

const DEFAULT_BASE_URL = 'https://api.widget.cevoid.com/v1'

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

type Params = Record<string, string | number | boolean | null | undefined>

export function createCevoidClient({
  publishableKey,
  baseUrl = DEFAULT_BASE_URL
}: {
  publishableKey: string
  baseUrl?: string
}) {
  async function get<T>(path: string, params: Params = {}, signal?: AbortSignal): Promise<Envelope<T>> {
    const url = new URL(baseUrl + path)
    for (const [key, value] of Object.entries(params)) {
      if (value != null && value !== '' && value !== false) url.searchParams.set(key, String(value))
    }

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${publishableKey}`, Accept: 'application/json' },
      signal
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

  return {
    /** GET /product-reviews/summaries/{product_ref}: the average rating, count and star distribution. */
    async getReviewSummary(productRef: string, signal?: AbortSignal): Promise<ReviewSummary> {
      const { data } = await get<ReviewSummary>(
        `/product-reviews/summaries/${encodeURIComponent(productRef)}`,
        {},
        signal
      )
      return data
    },

    /** GET /products/{product_ref}/reviews: one page of published reviews. */
    async listReviews(productRef: string, query: ReviewQuery = {}, signal?: AbortSignal): Promise<ReviewPage> {
      const { data, has_more, next_cursor } = await get<{ reviews: ReviewPage['reviews']; matched_count: number }>(
        `/products/${encodeURIComponent(productRef)}/reviews`,
        {
          sort: query.sort,
          rating: query.rating,
          with_media: query.withMedia,
          limit: query.limit,
          cursor: query.cursor
        },
        signal
      )
      return {
        reviews: data.reviews,
        matchedCount: data.matched_count,
        nextCursor: has_more ? (next_cursor ?? null) : null
      }
    }
  }
}

export type CevoidClient = ReturnType<typeof createCevoidClient>
