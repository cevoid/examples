import { photosOf, type ReviewPhoto } from './photos'
import { Stars } from './Stars'
import type { Review } from './types'

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

interface ReviewListProps {
  reviews: Review[]
  isRefreshing: boolean
  onOpenPhoto: (photo: ReviewPhoto) => void
}

export function ReviewList({ reviews, isRefreshing, onOpenPhoto }: ReviewListProps) {
  return (
    <ul className="cr-list" aria-busy={isRefreshing} data-refreshing={isRefreshing || undefined}>
      {reviews.map((review) => (
        <ReviewItem key={review.id} review={review} onOpenPhoto={onOpenPhoto} />
      ))}
    </ul>
  )
}

function ReviewItem({ review, onOpenPhoto }: { review: Review; onOpenPhoto: (photo: ReviewPhoto) => void }) {
  const photos = photosOf([review])

  return (
    <li className="cr-review">
      <div className="cr-review-meta">
        <span className="cr-author">{review.reviewer.display_name}</span>
        {review.purchase_verification === 'VERIFIED' && <span className="cr-verified">Verified buyer</span>}
        {review.variant && <span className="cr-variant">{review.variant.title}</span>}
      </div>

      <div className="cr-review-content">
        <div className="cr-review-header">
          <Stars rating={review.rating} size={13} />
          <time dateTime={review.submitted_at}>{dateFormat.format(new Date(review.submitted_at))}</time>
        </div>
        {review.title && <h3 className="cr-review-title">{review.title}</h3>}
        {review.body && <p className="cr-review-body">{review.body}</p>}

        {photos.length > 0 && (
          <ul className="cr-media">
            {photos.map((photo) => (
              <li key={photo.media.id}>
                <button type="button" className="cr-thumb" onClick={() => onOpenPhoto(photo)}>
                  <img src={photo.media.thumbnail_url} alt={photo.media.alt ?? ''} loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {review.responses.map((reply) => (
          <blockquote key={reply.id} className="cr-reply">
            <strong>Reply from {reply.author.display_name}</strong>
            <p>{reply.body}</p>
          </blockquote>
        ))}
      </div>
    </li>
  )
}

export function ReviewListSkeleton() {
  return (
    <ul className="cr-list" aria-busy="true" aria-label="Loading reviews">
      {[0, 1, 2].map((i) => (
        <li key={i} className="cr-review cr-skeleton" />
      ))}
    </ul>
  )
}
