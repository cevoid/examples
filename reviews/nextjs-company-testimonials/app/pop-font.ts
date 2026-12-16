import { Kanit } from 'next/font/google'

/** The Pop look's display font: heavy and italic. pop.css reads it as --ctp-display. */
export const popDisplay = Kanit({
  subsets: ['latin'],
  weight: ['800', '900'],
  style: ['italic'],
  variable: '--font-pop'
})
