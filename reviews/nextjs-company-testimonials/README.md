# Next.js customer testimonials

Customer testimonials for a Next.js store, built from verified company reviews with the [Cevoid Storefront API](https://docs.cevoid.com/developers/storefront-api). A row of testimonials shows your best written reviews under a serif heading with your average rating. It is a React Server Component, so the reviews are in the HTML that search engines and AI assistants read; the only JavaScript is the row's two arrow buttons.

More versions show how far the same data goes: **Classic**, a grid of bordered cards with no JavaScript at all; **Orbit**, a ring of cards in 3D that you drag and turn, built with three.js; and **Pop**, a wall in a bold sticker style with candy colors, thick outlines and hard shadows. Every version still renders each testimonial as HTML on the server.

![A testimonials section with the serif heading What our customers say, a 3.9 average from 341 reviews and a row of cards divided by thin lines, each with five stars, a title, the review text, the reviewer's first name and a Verified buyer mark](images/testimonials.webp)

**Live demo:** [examples.cevoid.com/reviews/nextjs-company-testimonials](https://examples.cevoid.com/reviews/nextjs-company-testimonials/) · **Step-by-step guide:** [Customer testimonials from company reviews with Next.js](https://docs.cevoid.com/developers/guides/nextjs-company-testimonials)

## Features

- **Testimonial row:** verified 4 and 5 star reviews with text, highest rated first, with the reviewer's first name and initial and the month they wrote it.
- **Server-rendered:** fetched in React Server Components and cached for an hour, so new reviews appear without a deploy.
- **One row:** three cards and a bit on wide screens, with previous and next buttons, and a swipeable card and a bit on phones. Without JavaScript the row still scrolls.
- **Accessible:** testimonials are `<figure>` and `<blockquote>` elements, star ratings have text labels, and the row scrolls with the keyboard.
- **Themeable:** every color, size and font is a CSS custom property, including the serif for the heading.

## Quick start

Requires Node.js 20 or later.

```bash
git clone https://github.com/cevoid/examples.git
cd examples/reviews/nextjs-company-testimonials
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:3000 for the testimonials, and /classic, /orbit and /pop for the other versions. The demos are light; add `?theme=dark` to any of them for dark mode. The value in `.env.example` points at Void & Oak, Cevoid's demo store, so you see real reviews without an account.

## Use your own reviews

Set `CEVOID_PUBLISHABLE_KEY` in `.env` to your workspace's publishable key (`cev_pk_...`), from Settings → Developers → API in Cevoid. Your workspace needs Reviews in its plan, and customers need company review requests to write reviews. Never use a secret key.

## Add it to your app

Copy `lib/cevoid/` and `components/testimonials/` into your Next.js app (App Router), import the stylesheet once in your root layout, and render the component in any Server Component:

```tsx
import '@/components/testimonials/testimonials.css'
import { Testimonials } from '@/components/testimonials'

export default function Home() {
  return (
    <>
      <Testimonials count={10} minRating={4} allReviewsHref="/reviews" />
    </>
  )
}
```

| Prop | Component | What it does |
|---|---|---|
| `count` | `Testimonials` | How many testimonials to show. Default 10. |
| `minRating` | `Testimonials` | The lowest star rating to show. Default 4. |
| `heading` | `Testimonials` | The section heading. Default "What our customers say". |
| `allReviewsHref` | `Testimonials` | A link to a page with all your company reviews. |
| `market` | `Testimonials` | A market ID (`mar_...`) to show testimonials translated for that market. |

## The other versions

The other versions are inspiration more than a drop-in. They use `lib/cevoid/` and `components/testimonials/Stars.tsx` like the main component, and take the same `count`, `minRating`, `heading`, `allReviewsHref` and `market` props.

- **Classic:** copy `components/testimonials-classic/`, import `classic.css` and render `TestimonialsClassic`. A grid on wide screens and a swipeable row on phones, in CSS only.
- **Orbit:** copy `components/testimonials-3d/`, install `three`, import `orbit.css` and render `TestimonialsOrbit`.
- **Pop:** copy `components/testimonials-pop/`, import `pop.css` and render `TestimonialsPop`. Set `--ctp-display` to a heavy italic display font; the demo uses Kanit from Google Fonts.

About the 3D ring:

- **The cards** are drawn on a 2D canvas from the review text (`cardArt.ts`) and used as textures in WebGL.
- **The HTML stays.** The server renders every testimonial as a list, visually hidden while the 3D scene runs, so search engines and screen readers read the same text.
- **Fallbacks.** Without WebGL or JavaScript the list shows as a grid. With reduced motion, the ring stops turning by itself.

## Project structure

```
app/
  layout.tsx            fonts and stylesheets
  page.tsx              the testimonials
  classic/page.tsx      the Classic version
  orbit/page.tsx        the Orbit version
  pop/page.tsx          the Pop wall
  pop-font.ts           the Pop display font
  serif-font.ts         the serif for the heading
  DemoNav.tsx           links between the versions
  page.css              the demo page and its dark mode (?theme=dark)
lib/cevoid/
  api.ts                a typed fetch client for the company review endpoints
  testimonials.ts       picks testimonials and formats names
  types.ts              response types
components/testimonials/
  Testimonials.tsx      the testimonials, rendered on the server
  RowArrows.tsx         previous and next buttons, the only client component
  Stars.tsx             star ratings
  testimonials.css      styles and custom properties
components/testimonials-classic/
  TestimonialsClassic.tsx  the Classic grid
  classic.css           its styles
components/testimonials-3d/
  TestimonialsOrbit.tsx the ring, rendered on the server
  OrbitStage.tsx        the ring in three.js
  cardArt.ts            draws a testimonial card for a texture
  orbit.css             styles and fallbacks
components/testimonials-pop/
  TestimonialsPop.tsx   the Pop wall
  pop.css               the Pop look
```

## License

[MIT](../../LICENSE)
