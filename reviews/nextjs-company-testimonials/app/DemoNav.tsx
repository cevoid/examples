import Link from 'next/link'

const versions = [
  { href: '/', label: 'Editorial', id: 'editorial' },
  { href: '/classic', label: 'Classic', id: 'classic' },
  { href: '/orbit', label: 'Orbit', id: 'orbit' },
  { href: '/pop', label: 'Pop', id: 'pop' }
] as const

/** Links between the versions of the testimonials. Part of the demo, not the widget. */
export function DemoNav({ current }: { current: (typeof versions)[number]['id'] }) {
  return (
    <nav className="demo-variants" aria-label="Testimonial versions">
      {versions.map((v) => (
        <Link key={v.id} href={v.href} aria-current={v.id === current ? 'page' : undefined}>
          {v.label}
        </Link>
      ))}
    </nav>
  )
}
