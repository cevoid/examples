import type { NextConfig } from 'next'

// EXAMPLES_BASE_PATH is set only by the examples.cevoid.com build, which exports this
// example as static HTML under its own path. Your own app runs as a normal Next.js app.
const basePath = process.env.EXAMPLES_BASE_PATH

const config: NextConfig = basePath ? { output: 'export', basePath, trailingSlash: true } : {}

export default config
