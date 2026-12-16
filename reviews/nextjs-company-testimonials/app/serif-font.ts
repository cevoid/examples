import { Cormorant_Garamond } from 'next/font/google'

/** The testimonials' serif heading font. page.css passes it to testimonials.css as --ct-serif. */
export const editorialSerif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-serif'
})
