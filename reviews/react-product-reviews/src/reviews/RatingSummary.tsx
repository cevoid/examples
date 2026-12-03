import { Stars } from './Stars'
import type { ReviewSummary } from './types'

const RATINGS = [5, 4, 3, 2, 1] as const

interface RatingSummaryProps {
  summary: ReviewSummary
  activeRating: number | null
  onSelectRating: (rating: number) => void
}

/** The average rating, the review count and a bar per star rating. Each bar filters the list. */
export function RatingSummary({ summary, activeRating, onSelectRating }: RatingSummaryProps) {
  const average = summary.average_rating ?? 0

  return (
    <div className="cr-summary">
      <div className="cr-average">
        <span className="cr-average-value">{average.toFixed(1)}</span>
        <div>
          <Stars rating={average} size={16} />
          <span className="cr-average-count">Based on {summary.rating_count.toLocaleString()} reviews</span>
        </div>
      </div>

      <ul className="cr-distribution" aria-label="Filter by rating">
        {RATINGS.map((stars) => {
          const count = summary.rating_distribution[stars] ?? 0
          const share = summary.rating_count ? (count / summary.rating_count) * 100 : 0
          return (
            <li key={stars}>
              <button
                type="button"
                className="cr-bar"
                aria-pressed={activeRating === stars}
                aria-label={`${stars} ${stars === 1 ? 'star' : 'stars'}: ${count} reviews`}
                disabled={count === 0}
                onClick={() => onSelectRating(stars)}
              >
                <span className="cr-bar-label">{stars}</span>
                <span className="cr-bar-track">
                  <span className="cr-bar-fill" style={{ width: `${share}%` }} />
                </span>
                <span className="cr-bar-count">{count}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
