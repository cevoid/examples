/** The parts of the Storefront API's company review responses this example uses. */

export interface CompanyReview {
  id: string
  rating: number
  title?: string
  body?: string
  language: string
  purchase_verification: 'VERIFIED' | 'UNVERIFIED' | string
  submitted_at: string
  reviewer: { display_name: string }
}

export interface CompanyReviewPage {
  reviews: CompanyReview[]
  matched_count: number
}

export interface QuestionSummary {
  question_id: string
  prompt: string
  format: string
  answer_count: number
  /** Set on WOULD_RECOMMEND questions. */
  yes_count?: number
}

export interface CompanyReviewSummary {
  rating_count: number
  text_review_count: number
  average_rating: number | null
  rating_distribution: Record<'1' | '2' | '3' | '4' | '5', number>
  verified_purchase_count: number
  question_summaries: QuestionSummary[]
}

export interface CompanyReviewQuery {
  sort?: 'latest' | 'oldest' | 'highest' | 'lowest'
  rating?: 1 | 2 | 3 | 4 | 5
  verified?: boolean
  limit?: number
  cursor?: string
  market?: string
}
