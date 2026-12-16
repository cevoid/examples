import { getCompanyReviewSummary } from '@/lib/cevoid/api'
import { getTestimonials, shortName, type TestimonialOptions } from '@/lib/cevoid/testimonials'
import { Stars } from '../testimonials/Stars'

const date = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' })
const numberFormat = new Intl.NumberFormat('en')

interface TestimonialsClassicProps extends TestimonialOptions {
  heading?: string
  /** Where "Read all reviews" goes: a page with all your company reviews. */
  allReviewsHref?: string
}

/**
 * The classic testimonial wall: a grid of bordered cards on wide screens and a
 * swipeable row on phones, with no client-side JavaScript. Renders nothing if the
 * reviews can't load, so a failed request never breaks the page.
 */
export async function TestimonialsClassic({
  heading = 'What our customers say',
  allReviewsHref,
  count = 6,
  ...options
}: TestimonialsClassicProps) {
  const [testimonials, summary] = await Promise.all([
    getTestimonials({ ...options, count }),
    getCompanyReviewSummary(options.market)
  ]).catch((error) => {
    console.error('Cevoid testimonials:', error)
    return [[], null] as const
  })
  if (testimonials.length === 0 || !summary?.average_rating) return null

  return (
    <section className="ctc-testimonials" aria-labelledby="ctc-heading">
      <header className="ctc-header">
        <h2 id="ctc-heading" className="ctc-heading">
          {heading}
        </h2>
        <p className="ctc-subheading">
          <Stars rating={summary.average_rating} size={16} />
          <span>
            {summary.average_rating.toFixed(1)} out of 5 from {numberFormat.format(summary.rating_count)} reviews
          </span>
        </p>
      </header>

      {/* Focusable, so keyboard users can scroll the row on phones. */}
      <ul className="ctc-list" tabIndex={0} aria-label="Customer testimonials">
        {testimonials.map((review) => (
          <li key={review.id} className="ctc-card">
            <figure>
              <Stars rating={review.rating} size={14} />
              <blockquote className="ctc-quote">
                {review.title && <p className="ctc-title">{review.title}</p>}
                <p className="ctc-body">{review.body}</p>
              </blockquote>
              <figcaption className="ctc-author">
                <span className="ctc-name">{shortName(review.reviewer.display_name)}</span>
                <span className="ctc-meta">
                  {review.purchase_verification === 'VERIFIED' && (
                    <span className="ctc-verified">Verified buyer · </span>
                  )}
                  <time dateTime={review.submitted_at}>{date.format(new Date(review.submitted_at))}</time>
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      {allReviewsHref && (
        <footer className="ctc-footer">
          <a className="ctc-all" href={allReviewsHref}>
            Read all reviews
          </a>
        </footer>
      )}
    </section>
  )
}
