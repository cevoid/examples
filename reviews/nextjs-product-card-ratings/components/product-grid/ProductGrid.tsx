import type { Product } from '@/lib/catalog'
import { getProductRatings } from '@/lib/cevoid/api'
import type { ProductRating } from '@/lib/cevoid/types'
import { ProductCard } from './ProductCard'

/** The first row's images load right away: one of them is the page's largest paint. */
const EAGER_IMAGES = 5

/**
 * A grid of product cards with star ratings. It asks Cevoid for every product's rating in
 * one request, by SKU, and renders on the server: no request from the shopper's browser,
 * and no layout shift when the stars arrive.
 */
export async function ProductGrid({ products }: { products: Product[] }) {
  const ratings = await loadRatings(products)

  return (
    <ul className="pg-grid">
      {products.map((product, index) => (
        <li key={product.sku}>
          <ProductCard product={product} rating={ratings.get(product.sku)} eager={index < EAGER_IMAGES} />
        </li>
      ))}
    </ul>
  )
}

/** Ratings are extra: if Cevoid can't be reached, the page still shows every product. */
async function loadRatings(products: Product[]): Promise<Map<string, ProductRating>> {
  try {
    return await getProductRatings(products.map((product) => product.sku))
  } catch (error) {
    console.error('Could not load product ratings from Cevoid', error)
    return new Map()
  }
}
