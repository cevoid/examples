import type { Metadata } from 'next'
import { TestimonialsPop } from '@/components/testimonials-pop/TestimonialsPop'
import '@/components/testimonials-pop/pop.css'
import { DemoNav } from '../DemoNav'
import { popDisplay } from '../pop-font'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Pop testimonials · Cevoid example'
}

export default function PopDemo() {
  return (
    <>
      <main className={`demo-main demo-pop ${popDisplay.variable}`}>
        <TestimonialsPop />
      </main>
      <DemoNav current="pop" />
    </>
  )
}
