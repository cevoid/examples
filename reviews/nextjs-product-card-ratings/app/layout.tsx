import type { Metadata } from 'next'
import { Inter_Tight } from 'next/font/google'
import Script from 'next/script'
import '@/components/product-grid/product-grid.css'
import './page.css'

const font = Inter_Tight({ subsets: ['latin'], weight: ['400', '500'] })

export const metadata: Metadata = {
  title: 'Lighting · Star ratings on product cards · Cevoid example',
  description:
    'A collection page with star ratings on every product card, rendered on the server with Next.js and the Cevoid Storefront API.'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={font.className}>
        {/* The demo is light. ?theme=dark turns on dark mode, for screenshots. */}
        <Script id="theme" strategy="beforeInteractive">
          {"if(new URLSearchParams(location.search).get('theme')==='dark')document.documentElement.dataset.theme='dark'"}
        </Script>
        {children}
      </body>
    </html>
  )
}
