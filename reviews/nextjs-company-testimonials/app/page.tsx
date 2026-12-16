import { Testimonials } from '@/components/testimonials'
import { DemoNav } from './DemoNav'

// Render on the server and refresh at most once an hour, so new reviews show up
// without a deploy and every visitor gets plain HTML.
export const revalidate = 3600

export default function Home() {
  return (
    <>
      <main className="demo-main">
        <Testimonials />
      </main>
      <DemoNav current="editorial" />
    </>
  )
}
