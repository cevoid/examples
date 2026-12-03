# React product reviews widget

A custom product reviews widget for React and TypeScript storefronts, built on the [Cevoid Storefront API](https://docs.cevoid.com/developers/storefront-api). It shows star ratings, a rating distribution you can filter by, customer photos, sorting and paginated reviews, in your own components and your own design. No embedded widget or third-party script: a typed `fetch` client, [TanStack Query](https://tanstack.com/query) and plain CSS.

Use it as a starting point for product reviews in a headless or custom storefront: Vite, Next.js, Remix, or a headless Shopify store on Hydrogen.

![A React product reviews section: a 4.1 average rating from 1,022 reviews, a bar per star rating, a grid of customer photos, a sort menu and the first reviews with verified buyer marks](images/reviews-section.webp)

**Live demo:** [examples.cevoid.com/reviews/react-product-reviews](https://examples.cevoid.com/reviews/react-product-reviews/) · **Step-by-step guide:** [Build a custom product reviews widget with React](https://docs.cevoid.com/developers/guides/react-product-reviews)

## Features

- **Rating summary:** the average star rating, the review count and a bar per star rating. Each bar filters the list.
- **Customer photos:** a 3 × 2 grid of review photos. The last tile shows how many more there are and filters the list to reviews with photos.
- **Photo viewer:** a photo at full size beside its review, with arrows and keyboard navigation between photos.
- **Review list:** stars, title, text, photos, the reviewer, a verified buyer mark, the product variant and replies from the store.
- **Sorting and filters:** newest, oldest, highest and lowest rated; by star rating; with photos.
- **Pagination:** cursor-based "Show more reviews", with loading, empty and error states.
- **Accessible:** labelled star ratings, a keyboard-operable sort menu, live regions for updates and a native `<dialog>`.
- **Themeable:** every color, radius and font is a CSS custom property.

![The photo viewer: a customer photo of a table lamp with previous and next arrows, and beside it Photo 2 of 6, four stars and the review text](images/photo-dialog.webp)

## Quick start

Requires Node.js 20 or later.

```bash
git clone https://github.com/cevoid/examples.git
cd examples/reviews/react-product-reviews
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173. The values in `.env.example` point at Void & Oak, Cevoid's demo store, so you see real reviews without an account.

## Use your own reviews

Set two values in `.env`:

| Variable | What it is |
|---|---|
| `VITE_CEVOID_PUBLISHABLE_KEY` | Your workspace's publishable key (`cev_pk_...`), from Settings → Developers → API in Cevoid. Safe in the browser. |
| `VITE_CEVOID_PRODUCT_REF` | The product: the SKU or barcode you already have on the page, your platform's product or variant ID (such as a Shopify ID), or its Cevoid ID (`prd_...`). No lookup needed. |

Your workspace needs Reviews in its plan. Never put a secret key in frontend code.

## Add it to your app

Copy `src/reviews/` into your project and install TanStack Query:

```bash
npm install @tanstack/react-query
```

Wrap your app in a `QueryClientProvider` (see `src/main.tsx`), then render the section on the product page:

```tsx
import { CevoidProvider, ProductReviews } from './reviews'

export function ProductPage({ sku }: { sku: string }) {
  return (
    <CevoidProvider publishableKey={import.meta.env.VITE_CEVOID_PUBLISHABLE_KEY}>
      {/* the rest of your product page */}
      <ProductReviews productRef={sku} />
    </CevoidProvider>
  )
}
```

`ProductReviews` takes `productRef`, an optional `pageSize` (default 10) and an optional `title`. The section has `id="reviews"`, so a rating next to the product title can link to `#reviews`.

- **Next.js:** render the section in a client component (`'use client'`) and read the key from `NEXT_PUBLIC_CEVOID_PUBLISHABLE_KEY`.
- **Hydrogen and Remix:** pass the selected variant's SKU as `productRef`.
- **SWR or framework loaders:** keep `api.ts` and the components, and replace `queries.ts` with hooks that return the same shapes.

## How it works

The section makes two kinds of Storefront API calls from the browser, with a publishable key in the `Authorization` header:

| Endpoint | Used for |
|---|---|
| [`GET /v1/product-reviews/summaries/{product_ref}`](https://docs.cevoid.com/developers/storefront-api/reviews/get-product-review-summary) | The average rating, the review count and the star distribution |
| [`GET /v1/products/{product_ref}/reviews`](https://docs.cevoid.com/developers/storefront-api/reviews/list-product-reviews) | Pages of reviews, with `sort`, `rating`, `with_media` and `cursor` |

The review list is a TanStack Query infinite query. The filters are part of its query key, so changing the sort or a filter starts again from the first page, and a cursor is only ever used with the filters it came from. While new results load, the previous reviews stay on screen.

| File | What it does |
|---|---|
| `src/reviews/api.ts` | Typed client for the two Storefront API calls |
| `src/reviews/types.ts` | The API's review types |
| `src/reviews/CevoidProvider.tsx` | Makes one API client with your publishable key available to the components |
| `src/reviews/queries.ts` | Query hooks: the summary, the photo grid and the paginated review list |
| `src/reviews/ProductReviews.tsx` | The section: holds the filters and puts the parts together |
| `src/reviews/RatingSummary.tsx` | Average rating and a bar per star rating that filters the list |
| `src/reviews/PhotoGrid.tsx` | The customer photo grid |
| `src/reviews/ReviewList.tsx` | The reviews, with photos and store replies, and the loading skeleton |
| `src/reviews/PhotoDialog.tsx` | A photo at full size with its review; arrows step through the photos |
| `src/reviews/SortMenu.tsx` | Accessible select-style sort menu |
| `src/reviews/Stars.tsx` | Accessible star rating with half stars |
| `src/reviews/reviews.css` | All styles, themed through CSS custom properties on `.cr-reviews` |
| `src/main.tsx` | The TanStack Query client: a minute of `staleTime`, no retries on `4xx` errors |

## Customize

- **Design:** override the `--cr-*` custom properties (`--cr-text`, `--cr-star`, `--cr-radius`, `--cr-font` and others), or replace the class names with your own components.
- **Markets and translations:** add `market` to both calls to show reviews translated for that market.
- **More filters:** `verified=true` lists only verified purchases; `submitted_after` and `submitted_before` limit the dates.
- **Ratings on category pages:** [Get product ratings](https://docs.cevoid.com/developers/storefront-api/reviews/get-product-ratings) returns the average and count for up to 100 products in one request.
- **SEO:** reviews rendered in the browser are not seen by every crawler. Add [rich snippets](https://docs.cevoid.com/developers/storefront-api/rich-snippets) to the product page's server-rendered HTML for star ratings in search results.

## FAQ

**Do I need a Cevoid account to run it?**
No. The example runs against Void & Oak, Cevoid's demo store. To show your own reviews you need a Cevoid workspace with Reviews and its publishable key.

**Is it safe to call the API from the browser?**
Yes, with a publishable key (`cev_pk_...`). It reads published storefront data only and cannot change anything in your workspace.

**Does it work with a headless Shopify store?**
Yes. Hydrogen is React, so the section works as it is. Pass the Shopify product ID or the selected variant's SKU as `productRef`.

**Where do the reviews come from?**
Cevoid collects reviews after each order, verifies purchases, moderates and translates them. This example only reads the published reviews.

## Learn more

- [Build a custom product reviews widget with React](https://docs.cevoid.com/developers/guides/react-product-reviews), the full guide
- [Storefront API reference](https://docs.cevoid.com/developers/storefront-api)
- [Cevoid Reviews](https://cevoid.com)

## License

[MIT](../../LICENSE)
