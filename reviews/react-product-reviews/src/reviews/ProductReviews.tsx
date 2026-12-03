import { useState } from 'react'
import { openViewer, PhotoDialog, type PhotoViewer, stepViewer } from './PhotoDialog'
import { PhotoGrid } from './PhotoGrid'
import { photosOf, type ReviewPhoto } from './photos'
import { type ReviewFilters, useProductReviews, useReviewPhotos, useReviewSummary } from './queries'
import { RatingSummary } from './RatingSummary'
import { ReviewList, ReviewListSkeleton } from './ReviewList'
import { SortMenu } from './SortMenu'
import type { Review, ReviewSort } from './types'
import './reviews.css'

const SORT_LABELS: Record<ReviewSort, string> = {
  latest: 'Newest',
  oldest: 'Oldest',
  highest: 'Highest rated',
  lowest: 'Lowest rated'
}

const DEFAULT_FILTERS: ReviewFilters = { sort: 'latest', rating: null, withMedia: false }

interface ProductReviewsProps {
  /** The product: its SKU, barcode, your platform's product or variant ID, or its Cevoid ID (prd_...). */
  productRef: string
  /** Reviews per page. */
  pageSize?: number
  /** The section's heading. */
  title?: string
}

/** A product's reviews section: summary, customer photos, filters, sorting and paginated reviews. */
export function ProductReviews({ productRef, pageSize = 10, title = 'In their own words' }: ProductReviewsProps) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [viewer, setViewer] = useState<PhotoViewer | null>(null)

  const summary = useReviewSummary(productRef)
  const photos = useReviewPhotos(productRef)
  const list = useProductReviews(productRef, filters, pageSize)

  const updateFilters = (changes: Partial<ReviewFilters>) => setFilters((current) => ({ ...current, ...changes }))
  // A photo opens among the photos around it: the grid's from the grid, the loaded reviews' from the list.
  const openPhotoFrom = (reviews: Review[]) => (photo: ReviewPhoto) => setViewer(openViewer(photosOf(reviews), photo))

  return (
    <section id="reviews" className="cr-reviews" aria-labelledby="cr-reviews-heading">
      <header className="cr-header">
        <p className="cr-eyebrow">Reviews</p>
        <h2 id="cr-reviews-heading" className="cr-heading">
          {title}
        </h2>
      </header>

      <div className="cr-layout">
        <aside className="cr-aside">
          {summary.data && summary.data.rating_count > 0 && (
            <RatingSummary
              summary={summary.data}
              activeRating={filters.rating}
              onSelectRating={(rating) => updateFilters({ rating: rating === filters.rating ? null : rating })}
            />
          )}
          {photos.data && photos.data.reviews.length > 0 && (
            <PhotoGrid
              reviews={photos.data.reviews}
              total={photos.data.matchedCount}
              onOpen={openPhotoFrom(photos.data.reviews)}
              onShowAll={() => updateFilters({ withMedia: true })}
            />
          )}
        </aside>

        <div className="cr-main">
          <div className="cr-toolbar">
            <p className="cr-count" aria-live="polite">
              {!list.isPending &&
                `${list.matchedCount.toLocaleString()} ${list.matchedCount === 1 ? 'review' : 'reviews'}`}
              {filters.rating && (
                <FilterChip
                  label={`${filters.rating} ${filters.rating === 1 ? 'star' : 'stars'}`}
                  clear="the rating filter"
                  onClear={() => updateFilters({ rating: null })}
                />
              )}
              {filters.withMedia && (
                <FilterChip
                  label="With photos"
                  clear="the photo filter"
                  onClear={() => updateFilters({ withMedia: false })}
                />
              )}
            </p>
            <SortMenu
              label="Sort by"
              value={filters.sort}
              options={SORT_LABELS}
              onChange={(sort) => updateFilters({ sort })}
            />
          </div>

          {list.isPending && <ReviewListSkeleton />}

          {list.error && list.reviews.length === 0 && (
            <p className="cr-message" role="alert">
              Reviews could not be loaded. {list.error.message}
            </p>
          )}

          {!list.isPending && !list.error && list.reviews.length === 0 && (
            <p className="cr-message">{emptyMessage(filters)}</p>
          )}

          {list.reviews.length > 0 && (
            <ReviewList
              reviews={list.reviews}
              isRefreshing={list.isRefreshing}
              onOpenPhoto={openPhotoFrom(list.reviews)}
            />
          )}

          {list.loadMoreFailed && (
            <p className="cr-message" role="alert">
              More reviews could not be loaded. Try again.
            </p>
          )}

          {list.hasMore && (
            <button type="button" className="cr-load-more" onClick={list.loadMore} disabled={list.isLoadingMore}>
              {list.isLoadingMore ? 'Loading…' : 'Show more reviews'}
            </button>
          )}
        </div>
      </div>

      <PhotoDialog
        viewer={viewer}
        onStep={(by) => setViewer((current) => current && stepViewer(current, by))}
        onClose={() => setViewer(null)}
      />
    </section>
  )
}

function FilterChip({ label, clear, onClear }: { label: string; clear: string; onClear: () => void }) {
  return (
    <button type="button" className="cr-chip" onClick={onClear}>
      {label} <span aria-hidden="true">×</span>
      <span className="cr-visually-hidden">Clear {clear}</span>
    </button>
  )
}

function emptyMessage({ rating, withMedia }: ReviewFilters): string {
  if (!rating) return withMedia ? 'No reviews with photos yet.' : 'No reviews yet.'
  return `No ${rating}-star reviews${withMedia ? ' with photos' : ''} yet.`
}
