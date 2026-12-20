import Image from 'next/image'
import type { Product } from '@/lib/catalog'
import type { ProductRating } from '@/lib/cevoid/types'
import { StarRating } from './StarRating'

const priceFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
})

/** One product card: your product data, with Cevoid's rating between the title and the price. */
export function ProductCard({
  product,
  rating,
  eager = false
}: {
  product: Product
  rating?: ProductRating
  /** Load the image right away, for cards in the first row. */
  eager?: boolean
}) {
  return (
    <article className="pg-card">
      <div className="pg-media">
        <Image
          src={product.image}
          alt=""
          width={819}
          height={1024}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 240px"
          loading={eager ? 'eager' : 'lazy'}
        />
        {product.badge && <span className="pg-badge">{product.badge}</span>}
      </div>
      <div className="pg-body">
        <p className="pg-brand">{product.brand}</p>
        <h2 className="pg-title">
          {/* The link covers the whole card (see .pg-title a::after). */}
          <a href={product.url}>
            <strong>{product.title}</strong>, {product.description}
          </a>
        </h2>
        <StarRating rating={rating} />
        <p className="pg-price">
          {product.compareAtPrice ? (
            <>
              <span className="pg-sr-only">Sale price </span>
              <span className="pg-price-sale">{priceFormat.format(product.price)}</span>{' '}
              <s>
                <span className="pg-sr-only">was </span>
                {priceFormat.format(product.compareAtPrice)}
              </s>
            </>
          ) : (
            priceFormat.format(product.price)
          )}
        </p>
      </div>
    </article>
  )
}
