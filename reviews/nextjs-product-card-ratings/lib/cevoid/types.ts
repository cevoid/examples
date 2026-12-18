/** One entry of GET /product-reviews/ratings: a product's rating, keyed by the references you sent. */
export interface ProductRating {
  /** The Cevoid product ID (prd_...). */
  product_id: string
  /** The references from your request that selected this product, such as ['VO-0055-AA']. */
  product_refs: string[]
  /** null when the product has no published reviews yet. */
  average_rating: number | null
  rating_count: number
}

export interface ProductRatingsResponse {
  data: ProductRating[]
  /** References that match no product in Cevoid. */
  missing_product_refs: string[]
}
