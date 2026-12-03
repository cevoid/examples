# Cevoid examples

Runnable code examples for building product reviews, UGC and loyalty into your own storefront with [Cevoid](https://cevoid.com) and the [Storefront API](https://docs.cevoid.com/developers/storefront-api). Each example is a small standalone project with a step-by-step guide on [docs.cevoid.com](https://docs.cevoid.com/developers).

| Example | What it builds | Stack | Guide |
|---|---|---|---|
| [React product reviews widget](reviews/react-product-reviews) | A product reviews section: star ratings, rating filters, customer photos, sorting and pagination | React, TypeScript, TanStack Query | [Guide](https://docs.cevoid.com/developers/guides/react-product-reviews) |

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

## Questions and issues

Open an issue in this repository, or read the [developer docs](https://docs.cevoid.com/developers).

## License

[MIT](LICENSE)
