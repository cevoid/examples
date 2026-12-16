import { getCompanyReviewSummary } from '@/lib/cevoid/api'
import { getTestimonials, recommendShare, shortName, type TestimonialOptions } from '@/lib/cevoid/testimonials'
import { Stars } from '../testimonials/Stars'

const date = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' })
const numberFormat = new Intl.NumberFormat('en')
const percent = new Intl.NumberFormat('en', { style: 'percent' })

interface TestimonialsPopProps extends TestimonialOptions {
  heading?: string
  allReviewsHref?: string
}

/**
 * The testimonial wall in the Pop look: candy-colored sticker cards with thick outlines
 * and hard shadows, a ticker with the rating, and a starburst with the score. The same
 * data and markup as the classic wall, so it is still plain HTML from the server.
 */
export async function TestimonialsPop({
  heading = 'What our customers say',
  allReviewsHref,
  count = 6,
  ...options
}: TestimonialsPopProps) {
  const [testimonials, summary] = await Promise.all([
    getTestimonials({ ...options, count }),
    getCompanyReviewSummary(options.market)
  ]).catch((error) => {
    console.error('Cevoid testimonials:', error)
    return [[], null] as const
  })
  if (testimonials.length === 0 || !summary?.average_rating) return null

  const recommend = recommendShare(summary)
  const facts = [
    `${summary.average_rating.toFixed(1)} out of 5`,
    `${numberFormat.format(summary.rating_count)} reviews`,
    ...(recommend !== null ? [`${percent.format(recommend)} would recommend us`] : []),
    'Verified buyers'
  ]

  return (
    <section className="ctp" aria-labelledby="ctp-heading">
      {/* The ticker repeats facts that are also in the heading, so screen readers skip it. */}
      <div className="ctp-ticker" aria-hidden="true">
        <div className="ctp-ticker-track">
          {[0, 1].map((copy) => (
            <span key={copy} className="ctp-ticker-run">
              {[...facts, ...facts].map((fact, i) => (
                <span key={i}>
                  {fact}
                  <span className="ctp-dot">★</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <div className="ctp-inner">
        <header className="ctp-head">
          <div>
            <p className="ctp-tag">Real reviews</p>
            <h2 id="ctp-heading" className="ctp-heading">
              {heading}
            </h2>
          </div>
          <p className="ctp-burst">
            <span className="ctp-burst-value">{summary.average_rating.toFixed(1)}</span>
            <span className="ctp-burst-label">out of 5</span>
            <Stars rating={summary.average_rating} size={14} />
            <span className="ctp-burst-count">{numberFormat.format(summary.rating_count)} reviews</span>
          </p>
        </header>

        <ul className="ctp-list" aria-label="Customer testimonials">
          {testimonials.map((review) => (
            <li key={review.id} className="ctp-card">
              <figure>
                <Stars rating={review.rating} size={24} />
                <blockquote className="ctp-quote">
                  {review.title && <p className="ctp-title">{review.title}</p>}
                  <p className="ctp-body">{review.body}</p>
                </blockquote>
                <figcaption className="ctp-author">
                  <span className="ctp-avatar" aria-hidden="true">
                    {initials(shortName(review.reviewer.display_name))}
                  </span>
                  <span>
                    <span className="ctp-name">{shortName(review.reviewer.display_name)}</span>
                    <span className="ctp-meta">
                      {review.purchase_verification === 'VERIFIED' && 'Verified buyer · '}
                      <time dateTime={review.submitted_at}>{date.format(new Date(review.submitted_at))}</time>
                    </span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        {allReviewsHref && (
          <footer className="ctp-footer">
            <a className="ctp-button" href={allReviewsHref}>
              Read all reviews
            </a>
          </footer>
        )}
      </div>
    </section>
  )
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}
