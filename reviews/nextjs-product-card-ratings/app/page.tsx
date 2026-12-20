import { ProductGrid } from '@/components/product-grid'
import { lighting } from '@/lib/catalog'

/** A collection page: your products, with Cevoid's star rating on every card. */
export default function LightingPage() {
  return (
    <main className="demo-main">
      <nav className="demo-breadcrumb" aria-label="Breadcrumb">
        <a href="https://demo.cevoid.com/void-oak">Home</a> <span aria-hidden="true">/</span> Lighting
      </nav>
      <header className="demo-header">
        <h1>Lighting</h1>
        <p>Pendants, table lamps and floor lamps designed for long Nordic evenings.</p>
      </header>
      <p className="demo-count">{lighting.length} products</p>
      <ProductGrid products={lighting} />
    </main>
  )
}
