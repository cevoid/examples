# Next.js star ratings on product cards

A collection page for a Next.js store with a star rating on every product card, from [Cevoid](https://cevoid.com) product reviews and the [Storefront API](https://docs.cevoid.com/developers/storefront-api). One request gets the rating of every product on the page by SKU, and the grid renders on the server, so the stars are in the HTML with no client JavaScript and no layout shift.

![A Lighting collection page with ten product cards, each with a product photo, the brand, the product name, five stars with the average rating and review count, and the price](images/product-card-ratings.webp)

**Live demo:** [examples.cevoid.com/reviews/nextjs-product-card-ratings](https://examples.cevoid.com/reviews/nextjs-product-card-ratings/) · **Step-by-step guide:** [Star ratings on product cards with Next.js](https://docs.cevoid.com/developers/guides/nextjs-product-card-ratings)

## Features

- **One request per page:** Get product ratings takes up to 100 product references at once and returns each rating under the references you sent.
- **Your own product IDs:** cards ask for ratings by SKU. A store product ID, variant ID or barcode works too, so you don't need to store Cevoid's IDs.
- **Server-rendered:** fetched in a React Server Component and cached for an hour, so new reviews appear without a deploy.
- **Calm when empty:** a product with no reviews yet shows no stars, and the prices still line up across a row.
- **Never blocks the page:** if Cevoid can't be reached, the grid shows every product without stars.
- **Accessible:** each rating reads as one sentence, such as "Rated 4.1 out of 5 from 1,022 reviews", and the whole card is one link.
- **Themeable:** every color and size is a CSS custom property.

## Quick start

Requires Node.js 20 or later.

```bash
git clone https://github.com/cevoid/examples.git
cd examples/reviews/nextjs-product-card-ratings
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:3000. The demo is light; add `?theme=dark` for dark mode. The value in `.env.example` points at Void & Oak, Cevoid's demo store, so you see real ratings without an account.

## Use your own products

1. Set `CEVOID_PUBLISHABLE_KEY` in `.env` to your workspace's publishable key (`cev_pk_...`), from Settings → Developers → API in Cevoid. Your workspace needs Reviews in its plan. Never use a secret key.
2. Replace `lib/catalog.ts` with your products from your commerce platform. Each needs a reference Cevoid knows: the SKU, your store's product or variant ID, or a barcode.

## Add it to your app

Copy `lib/cevoid/` and `components/product-grid/` into your Next.js app (App Router), import the stylesheet once in your root layout, and render the grid in any Server Component with your products:

```tsx
import '@/components/product-grid/product-grid.css'
import { ProductGrid } from '@/components/product-grid'

export default async function CollectionPage() {
  const products = await getCollectionProducts('lighting') // your catalog
  return <ProductGrid products={products} />
}
```

To use your own card, keep `getProductRatings` and `StarRating`: call `getProductRatings(skus)` once for the page and pass `ratings.get(sku)` to `<StarRating rating={...} />` inside your card.

## Project structure

```
app/
  layout.tsx            font and stylesheets
  page.tsx              the Lighting collection page
  page.css              the demo page and its dark mode (?theme=dark)
lib/
  catalog.ts            stands in for your store's products
lib/cevoid/
  api.ts                getProductRatings: one request, ratings by reference
  types.ts              response types
components/product-grid/
  ProductGrid.tsx       the grid, rendered on the server
  ProductCard.tsx       one product card
  StarRating.tsx        stars, average and count
  product-grid.css      styles and custom properties
```

## License

[MIT](../../LICENSE)
