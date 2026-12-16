import { getCompanyReviewSummary } from '@/lib/cevoid/api'
import { getTestimonials, recommendShare, shortName, type TestimonialOptions } from '@/lib/cevoid/testimonials'
import { Stars } from '../testimonials/Stars'
import { OrbitStage, type OrbitCard } from './OrbitStage'

const date = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' })
const numberFormat = new Intl.NumberFormat('en')
const percent = new Intl.NumberFormat('en', { style: 'percent' })

interface TestimonialsOrbitProps extends TestimonialOptions {
  heading?: string
  allReviewsHref?: string
}

/**
 * Testimonials on a ring of cards in 3D, drawn with WebGL. The server renders every
 * testimonial as HTML, so search engines and screen readers get the same text, and
 * the ring is drawn on top of that in the browser. Without WebGL or JavaScript the
 * same HTML shows as a plain grid.
 */
export async function TestimonialsOrbit({
  heading = 'What our customers say',
  allReviewsHref,
  count = 14,
  ...options
}: TestimonialsOrbitProps) {
  const [testimonials, summary] = await Promise.all([
    getTestimonials({ ...options, count }),
    getCompanyReviewSummary(options.market)
  ]).catch((error) => {
    console.error('Cevoid testimonials:', error)
    return [[], null] as const
  })
  if (testimonials.length === 0 || !summary?.average_rating) return null

  const recommend = recommendShare(summary)
  const cards: OrbitCard[] = testimonials.map((review) => ({
    id: review.id,
    rating: review.rating,
    title: review.title ?? null,
    body: review.body ?? '',
    name: shortName(review.reviewer.display_name),
    meta: `${review.purchase_verification === 'VERIFIED' ? 'Verified buyer · ' : ''}${date.format(
      new Date(review.submitted_at)
    )}`
  }))

  return (
    <section className="cto" aria-labelledby="cto-heading">
      <header className="cto-head">
        <h2 id="cto-heading" className="cto-heading">
          {heading}
        </h2>
        <p className="cto-score">
          <Stars rating={summary.average_rating} size={18} />
          <span>
            <strong>{summary.average_rating.toFixed(1)}</strong> out of 5 from {numberFormat.format(summary.rating_count)}{' '}
            reviews
            {recommend !== null && <> · {percent.format(recommend)} would recommend us</>}
          </span>
        </p>
      </header>

      <OrbitStage cards={cards} />

      {/* The testimonials as HTML. Hidden from view while the ring runs, shown as a grid without it. */}
      <ul className="cto-list" aria-label="Customer testimonials">
        {cards.map((card) => (
          <li key={card.id} className="cto-card">
            <figure>
              <Stars rating={card.rating} size={14} />
              <blockquote>
                {card.title && <p className="cto-title">{card.title}</p>}
                <p>{card.body}</p>
              </blockquote>
              <figcaption>
                {card.name} <span className="cto-meta">{card.meta}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      {allReviewsHref && (
        <footer className="cto-footer">
          <a className="cto-all" href={allReviewsHref}>
            Read all reviews
          </a>
        </footer>
      )}
    </section>
  )
}
