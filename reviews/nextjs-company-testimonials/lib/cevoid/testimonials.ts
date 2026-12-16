import { listCompanyReviews } from './api'
import type { CompanyReview, CompanyReviewSummary } from './types'

export interface TestimonialOptions {
  /** How many testimonials to show. */
  count?: number
  /** The lowest star rating to show. */
  minRating?: number
  market?: string
}

/**
 * Picks testimonials from your company reviews: verified purchases, highest rated first,
 * with written text. Star-only ratings have no text to quote, so they are skipped, and
 * at most three pages are read.
 */
export async function getTestimonials({ count = 10, minRating = 4, market }: TestimonialOptions = {}) {
  const testimonials: CompanyReview[] = []
  let cursor: string | undefined

  for (let page = 0; page < 3 && testimonials.length < count; page++) {
    const result = await listCompanyReviews({ sort: 'highest', verified: true, limit: 24, cursor, market })
    for (const review of result.reviews) {
      if (review.rating < minRating) return testimonials
      if (review.body?.trim()) testimonials.push(review)
      if (testimonials.length === count) return testimonials
    }
    if (!result.nextCursor) break
    cursor = result.nextCursor
  }
  return testimonials
}

/** The share of reviewers who answered yes to a "Would you recommend" question, if you ask one. */
export function recommendShare(summary: CompanyReviewSummary): number | null {
  const question = summary.question_summaries.find((q) => q.format === 'WOULD_RECOMMEND')
  if (!question?.answer_count || question.yes_count === undefined) return null
  return question.yes_count / question.answer_count
}

/** "Oliver Walker" becomes "Oliver W.": enough to be real, without a customer's full name. */
export function shortName(displayName: string): string {
  const [first, ...rest] = displayName.trim().split(/\s+/)
  const last = rest.at(-1)
  return last ? `${first} ${last[0]}.` : (first ?? 'A customer')
}
