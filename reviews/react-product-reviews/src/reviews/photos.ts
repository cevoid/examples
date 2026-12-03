import type { Review, ReviewMedia } from './types'

/** A review photo and the review it belongs to. */
export interface ReviewPhoto {
  media: ReviewMedia
  review: Review
}

/** Every photo of the given reviews, in order. */
export function photosOf(reviews: Review[]): ReviewPhoto[] {
  return reviews.flatMap((review) =>
    review.media.filter((media) => media.type === 'IMAGE').map((media) => ({ media, review }))
  )
}
