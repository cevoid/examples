// Builds every example in examples.json into one static site in site/, for
// examples.cevoid.com: each example at /<path>/ and an index page at /.
// Each example builds with the values in its .env.example, the same demo
// store values a fresh clone runs with. Run: npm run build
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const site = path.join(root, 'site')
const examples = JSON.parse(readFileSync(path.join(root, 'examples.json'), 'utf8'))

/** KEY=value lines of a .env file; comments and blank lines skipped. */
function readEnv(file) {
  if (!existsSync(file)) return {}
  const env = {}
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
    if (match) env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2')
  }
  return env
}

const run = (cwd, args, env = process.env) => execFileSync('npm', args, { cwd, env, stdio: 'inherit' })

rmSync(site, { recursive: true, force: true })
mkdirSync(site, { recursive: true })

for (const example of examples) {
  const dir = path.join(root, example.path)
  const base = `/${example.path}/`
  console.log(`\n▸ ${example.path} → ${base}`)
  run(dir, ['ci', '--no-audit', '--no-fund'])
  // .env.example first, so a local .env cannot leak into the deployed demo.
  const env = { ...process.env, ...readEnv(path.join(dir, '.env.example')) }
  if (example.framework === 'next') {
    // Next.js exports static HTML to out/ when EXAMPLES_BASE_PATH is set (next.config.ts).
    run(dir, ['run', 'build'], { ...env, EXAMPLES_BASE_PATH: base.slice(0, -1) })
    cpSync(path.join(dir, 'out'), path.join(site, example.path), { recursive: true })
  } else {
    run(dir, ['run', 'build', '--', '--base', base, '--outDir', path.join(site, example.path), '--emptyOutDir'], env)
  }
}

const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const repo = 'https://github.com/cevoid/examples'

const items = examples
  .map(
    (e) => `      <li>
        <h2><a href="/${escape(e.path)}/">${escape(e.title)}</a></h2>
        <p>${escape(e.description)}</p>
        <p class="meta">${escape(e.stack)} · <a href="${repo}/tree/main/${escape(e.path)}">Source</a> · <a href="${escape(e.guide)}">Guide</a></p>
      </li>`
  )
  .join('\n')

writeFileSync(
  path.join(site, 'index.html'),
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Cevoid examples</title>
    <meta name="description" content="Live demos of Cevoid's runnable code examples: product reviews, UGC and loyalty in your own storefront with the Storefront API." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&display=swap" rel="stylesheet" />
    <style>
      body { margin: 0; font-family: 'Inter Tight', ui-sans-serif, system-ui, sans-serif; color: #111; background: #fff; -webkit-font-smoothing: antialiased }
      main { max-width: 640px; margin: 0 auto; padding: 64px 16px }
      h1 { font-size: 28px; font-weight: 600; margin: 0 0 8px }
      .lead { color: #555; margin: 0 0 40px; line-height: 1.6 }
      ul { list-style: none; margin: 0; padding: 0 }
      li { padding: 20px 0; border-top: 1px solid #e5e5e5 }
      h2 { font-size: 17px; font-weight: 500; margin: 0 0 6px }
      p { margin: 0; line-height: 1.6; color: #555 }
      .meta { margin-top: 8px; font-size: 14px; color: #777 }
      a { color: inherit }
    </style>
  </head>
  <body>
    <main>
      <h1>Cevoid examples</h1>
      <p class="lead">Live demos of the examples in <a href="${repo}">cevoid/examples</a>. Each one has a step-by-step guide on <a href="https://docs.cevoid.com/developers">docs.cevoid.com</a>.</p>
      <ul>
${items}
      </ul>
    </main>
  </body>
</html>
`
)

console.log(`\n✓ ${examples.length} example(s) built into site/`)
