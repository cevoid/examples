import { CevoidProvider, ProductReviews } from './reviews'

const publishableKey = import.meta.env.VITE_CEVOID_PUBLISHABLE_KEY
const productRef = import.meta.env.VITE_CEVOID_PRODUCT_REF

export function App() {
  if (!publishableKey || !productRef) {
    return (
      <main style={{ padding: 48, fontFamily: 'system-ui' }}>
        <p role="alert">
          Copy <code>.env.example</code> to <code>.env</code> and set <code>VITE_CEVOID_PUBLISHABLE_KEY</code> and{' '}
          <code>VITE_CEVOID_PRODUCT_REF</code>.
        </p>
      </main>
    )
  }

  return (
    <CevoidProvider publishableKey={publishableKey}>
      <ProductReviews productRef={productRef} title="In their own words" />
    </CevoidProvider>
  )
}
