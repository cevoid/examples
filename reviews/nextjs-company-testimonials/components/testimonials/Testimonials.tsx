import { useId } from 'react'
import { getCompanyReviewSummary } from '@/lib/cevoid/api'
import { getTestimonials, shortName, type TestimonialOptions } from '@/lib/cevoid/testimonials'
import { Stars } from './Stars'
import { RowArrows } from './RowArrows'

const date = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' })
const numberFormat = new Intl.NumberFormat('en')

interface TestimonialsProps extends TestimonialOptions {
  heading?: string
  /** Where "Read all reviews" goes: a page with all your company reviews. */
  allReviewsHref?: string
}

/**
 * Testimonials from verified company reviews: a serif heading and one row of cards
 * divided by hairlines. The row scrolls sideways; the arrows are a small client
 * component, and without JavaScript the row still scrolls by touch, wheel or keyboard.
 * Renders nothing if the reviews can't load, so a failed request never breaks the page.
 */
export async function Testimonials({
  heading = 'What our customers say',
  allReviewsHref,
  count = 10,
  ...options
}: TestimonialsProps) {
  // Unique ids, so two sections on one page never clash.
  const headingId = useId()
  const listId = useId()
  const [testimonials, summary] = await Promise.all([
    getTestimonials({ ...options, count }),
    getCompanyReviewSummary(options.market)
  ]).catch((error) => {
    console.error('Cevoid testimonials:', error)
    return [[], null] as const
  })
  if (testimonials.length === 0 || !summary?.average_rating) return null

  return (
    <section className="ct-testimonials" aria-labelledby={headingId}>
      <header className="ct-head">
        <div>
          <h2 id={headingId} className="ct-heading">
            {heading}
          </h2>
          <p className="ct-score">
            <Stars rating={summary.average_rating} size={14} />
            <span>
              {summary.average_rating.toFixed(1)} out of 5 · {numberFormat.format(summary.rating_count)} reviews
            </span>
          </p>
        </div>
        <RowArrows listId={listId} />
      </header>

      {/* Focusable, so keyboard users can scroll the row. */}
      <ul id={listId} className="ct-list" tabIndex={0} aria-label="Customer testimonials">
        {testimonials.map((review) => (
          <li key={review.id} className="ct-card">
            <figure>
              <Stars rating={review.rating} size={13} />
              <blockquote className="ct-quote">
                {review.title && <p className="ct-title">{review.title}</p>}
                <p className="ct-body">{review.body}</p>
              </blockquote>
              <figcaption className="ct-author">
                <span className="ct-name">{shortName(review.reviewer.display_name)}</span>
                <span className="ct-meta">
                  {review.purchase_verification === 'VERIFIED' && <>Verified buyer · </>}
                  <time dateTime={review.submitted_at}>{date.format(new Date(review.submitted_at))}</time>
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      {allReviewsHref && (
        <footer className="ct-footer">
          <a className="ct-all" href={allReviewsHref}>
            Read all reviews
          </a>
        </footer>
      )}
    </section>
  )
}
