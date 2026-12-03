/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CEVOID_PUBLISHABLE_KEY?: string
  readonly VITE_CEVOID_PRODUCT_REF?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
