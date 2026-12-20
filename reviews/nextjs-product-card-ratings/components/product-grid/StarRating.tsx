import type { ProductRating } from '@/lib/cevoid/types'

const numberFormat = new Intl.NumberFormat('en-US')

/**
 * A product's average rating and review count, for a product card. Five stars filled to
 * the exact average, then the average and the count. Screen readers get one sentence.
 * A product with no published reviews yet gets nothing, so its card stays clean.
 */
export function StarRating({ rating }: { rating?: ProductRating }) {
  if (!rating || rating.average_rating === null || rating.rating_count === 0) return null

  // Rounded down to one decimal, so a 4.96 reads 4.9 and never 5.0.
  const average = (Math.floor(rating.average_rating * 10) / 10).toFixed(1)
  const count = numberFormat.format(rating.rating_count)
  const filled = (rating.average_rating / 5) * 100

  return (
    <p className="pg-rating">
      <span className="pg-sr-only">
        Rated {average} out of 5 from {count} {rating.rating_count === 1 ? 'review' : 'reviews'}
      </span>
      <span className="pg-stars" aria-hidden="true">
        <Stars />
        <span className="pg-stars-filled" style={{ width: `${filled}%` }}>
          <Stars />
        </span>
      </span>
      <span aria-hidden="true">
        <span className="pg-rating-average">{average}</span> <span className="pg-rating-count">({count})</span>
      </span>
    </p>
  )
}

function Stars() {
  return (
    <svg viewBox="0 0 120 24" width="70" height="14">
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          transform={`translate(${i * 24} 0)`}
          d="M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z"
        />
      ))}
    </svg>
  )
}
