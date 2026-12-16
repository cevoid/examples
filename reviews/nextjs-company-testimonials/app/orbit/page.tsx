import type { Metadata } from 'next'
import { TestimonialsOrbit } from '@/components/testimonials-3d/TestimonialsOrbit'
import '@/components/testimonials-3d/orbit.css'
import { DemoNav } from '../DemoNav'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Testimonials in 3D · Cevoid example'
}

export default function OrbitDemo() {
  return (
    <>
      <noscript>
        {/* Without JavaScript there is no ring: show the testimonials as a grid. */}
        <style>{'.cto-stage{display:none}.cto:not([data-fallback]) .cto-list{position:static;width:auto;height:auto;overflow:visible;clip-path:none;white-space:normal}'}</style>
      </noscript>
      <main className="demo-main">
        <TestimonialsOrbit />
      </main>
      <DemoNav current="orbit" />
    </>
  )
}
