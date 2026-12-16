import type { Metadata } from 'next'
import { TestimonialsClassic } from '@/components/testimonials-classic/TestimonialsClassic'
import '@/components/testimonials-classic/classic.css'
import { DemoNav } from '../DemoNav'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Classic testimonials · Cevoid example'
}

export default function ClassicDemo() {
  return (
    <>
      <main className="demo-main">
        <TestimonialsClassic />
      </main>
      <DemoNav current="classic" />
    </>
  )
}
