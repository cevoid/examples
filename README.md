# Cevoid examples

Runnable code examples for building product reviews, UGC and loyalty into your own storefront with [Cevoid](https://cevoid.com) and the [Storefront API](https://docs.cevoid.com/developers/storefront-api). Each example is a small standalone project with a step-by-step guide on [docs.cevoid.com](https://docs.cevoid.com/developers).

| Example | What it builds | Stack | Live demo | Guide |
|---|---|---|---|---|
| [React product reviews widget](reviews/react-product-reviews) | A product reviews section: star ratings, rating filters, customer photos, sorting and pagination | React, TypeScript, TanStack Query | [Demo](https://examples.cevoid.com/reviews/react-product-reviews/) | [Guide](https://docs.cevoid.com/developers/guides/react-product-reviews) |
| [Next.js customer testimonials](reviews/nextjs-company-testimonials) | A row of testimonials from verified company reviews, rendered on the server, plus a classic grid, a 3D ring and a bold Pop style | Next.js, React Server Components, TypeScript | [Demo](https://examples.cevoid.com/reviews/nextjs-company-testimonials/) | [Guide](https://docs.cevoid.com/developers/guides/nextjs-company-testimonials) |
| [Next.js star ratings on product cards](reviews/nextjs-product-card-ratings) | A collection page with a star rating on every product card, from one ratings request by SKU, rendered on the server | Next.js, React Server Components, TypeScript | [Demo](https://examples.cevoid.com/reviews/nextjs-product-card-ratings/) | [Guide](https://docs.cevoid.com/developers/guides/nextjs-product-card-ratings) |

## Running an example

Each folder is a standalone project:

```bash
git clone https://github.com/cevoid/examples.git
cd examples/reviews/react-product-reviews
cp .env.example .env
npm install
npm run dev
```

The values in each `.env.example` point at Void & Oak, Cevoid's demo store, so every example runs before you add your own keys.

Examples use publishable keys (`cev_pk_...`) only, which are safe in the browser. Never commit a secret key.

## Live demos

Every example runs live at [examples.cevoid.com](https://examples.cevoid.com), built from `main` with the values in its `.env.example`. `npm run build` in the repository root builds them all into one static site in `site/`, each at its own path: `reviews/react-product-reviews` is served at `/reviews/react-product-reviews/`. A new example joins the site when it is listed in `examples.json`.

## Questions and issues

Open an issue in this repository, or read the [developer docs](https://docs.cevoid.com/developers).

## License

[MIT](LICENSE)
