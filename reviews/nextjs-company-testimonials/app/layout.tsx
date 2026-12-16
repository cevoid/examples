import type { Metadata } from 'next'
import { Inter_Tight } from 'next/font/google'
import Script from 'next/script'
import '@/components/testimonials/testimonials.css'
import './page.css'
import { editorialSerif } from './serif-font'

const font = Inter_Tight({ subsets: ['latin'], weight: ['400', '500', '600'] })

export const metadata: Metadata = {
  title: 'Customer testimonials · Cevoid example',
  description: 'Testimonials from verified company reviews, rendered on the server with Next.js and the Cevoid Storefront API.'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${font.className} ${editorialSerif.variable}`}>
        {/* The demos are light. ?theme=dark turns on dark mode, for screenshots. */}
        <Script id="theme" strategy="beforeInteractive">
          {"if(new URLSearchParams(location.search).get('theme')==='dark')document.documentElement.dataset.theme='dark'"}
        </Script>
        {children}
      </body>
    </html>
  )
}
