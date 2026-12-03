/** The Storefront API's review types. Reference: https://docs.cevoid.com/developers/storefront-api */

export type ReviewSort = 'latest' | 'oldest' | 'highest' | 'lowest'

export interface ReviewMedia {
  id: string
  type: 'IMAGE' | 'VIDEO'
  url: string
  thumbnail_url: string
  alt?: string | null
  aspect_ratio?: number
}

export interface ReviewReply {
  id: string
  body: string
  created_at: string
  author: { display_name: string }
}

export interface Review {
  id: string
  rating: number
  title?: string | null
  body?: string | null
  language: string
  purchase_verification: string
  submitted_at: string
  reviewer: { display_name: string }
  media: ReviewMedia[]
  responses: ReviewReply[]
  variant?: { id: string; title: string } | null
}

export interface ReviewSummary {
  product_id: string
  rating_count: number
  average_rating: number | null
  rating_distribution: Record<'1' | '2' | '3' | '4' | '5', number>
}

/** One page of reviews, with the cursor for the next. */
export interface ReviewPage {
  reviews: Review[]
  matchedCount: number
  nextCursor: string | null
}

export interface ReviewQuery {
  sort?: ReviewSort
  rating?: number | null
  /** Only reviews with at least one photo or video. */
  withMedia?: boolean
  limit?: number
  cursor?: string | null
}
