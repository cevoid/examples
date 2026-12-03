import { photosOf, type ReviewPhoto } from './photos'
import type { Review } from './types'

const TILES = 6

interface PhotoGridProps {
  reviews: Review[]
  /** How many reviews have photos in all. */
  total: number
  onOpen: (photo: ReviewPhoto) => void
  onShowAll: () => void
}

/** Up to six review photos in a 3 × 2 grid. The last tile says how many more there are and filters the list to them. */
export function PhotoGrid({ reviews, total, onOpen, onShowAll }: PhotoGridProps) {
  const photos = photosOf(reviews).slice(0, TILES)
  const shownReviews = new Set(photos.slice(0, TILES - 1).map((photo) => photo.review.id)).size
  const more = photos.length === TILES ? total - shownReviews : 0

  return (
    <div className="cr-photos">
      <h3 className="cr-subheading">Customer photos</h3>
      <ul className="cr-photo-grid">
        {photos.map((photo, index) => {
          const isMoreTile = index === TILES - 1 && more > 0
          return (
            <li key={photo.media.id}>
              <button type="button" className="cr-thumb" onClick={() => (isMoreTile ? onShowAll() : onOpen(photo))}>
                <img
                  src={photo.media.thumbnail_url}
                  alt={isMoreTile ? '' : (photo.media.alt ?? `Photo from ${photo.review.reviewer.display_name}`)}
                  loading="lazy"
                />
                {isMoreTile && (
                  <span className="cr-thumb-more">
                    +{more}
                    <span className="cr-visually-hidden"> more reviews with photos</span>
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
