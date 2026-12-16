/*
 * Draws a testimonial as a card on a 2D canvas, for use as a WebGL texture. The 3D
 * versions use it, so the cards carry the same text the server rendered as HTML.
 */

export interface TestimonialCard {
  id: string
  rating: number
  title: string | null
  body: string
  name: string
  meta: string
}

/* The card in world units and as a texture, in pixels. Same 4:5 shape. */
export const CARD_W = 1.25
export const CARD_H = 1.5625
export const TEX_W = 720
export const TEX_H = 900

export const themes = {
  light: {
    surface: '#ffffff',
    back: '#f1f1ef',
    border: '#e6e6e4',
    text: '#0a0a0a',
    muted: '#6f6f6f',
    star: '#fbbf24',
    starEmpty: '#d9d9d9'
  },
  dark: {
    surface: '#151515',
    back: '#1d1d1d',
    border: '#2a2a2a',
    text: '#f5f5f4',
    muted: '#a1a1a1',
    star: '#fbbf24',
    starEmpty: '#404040'
  }
}
export type Theme = (typeof themes)['light']

export function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1)
  return t * t * (3 - 2 * t)
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

export function drawBack(canvas: HTMLCanvasElement, colors: Theme) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  roundRect(ctx, 1, 1, canvas.width - 2, canvas.height - 2, 8)
  ctx.fillStyle = colors.back
  ctx.fill()
}

/** Draws one testimonial card: stars, quote, and the reviewer with an initials avatar. */
export function drawCard(
  canvas: HTMLCanvasElement,
  card: TestimonialCard,
  colors: Theme,
  font: string
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const pad = 56
  const width = TEX_W - pad * 2
  ctx.clearRect(0, 0, TEX_W, TEX_H)

  roundRect(ctx, 2, 2, TEX_W - 4, TEX_H - 4, 36)
  ctx.fillStyle = colors.surface
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = colors.border
  ctx.stroke()

  // Stars.
  for (let i = 0; i < 5; i++) {
    const fill = Math.min(Math.max(card.rating - i, 0), 1)
    drawStar(ctx, pad + i * 44 + 18, pad + 18, 19, fill, colors)
  }

  // Title and quote, cut to fit above the reviewer.
  let y = pad + 84
  ctx.fillStyle = colors.text
  ctx.textBaseline = 'top'
  if (card.title) {
    ctx.font = `600 40px ${font}`
    for (const line of wrap(ctx, card.title, width, 2)) {
      ctx.fillText(line, pad, y)
      y += 52
    }
    y += 14
  }
  ctx.font = `400 34px ${font}`
  const bottom = TEX_H - pad - 110
  const lines = Math.max(Math.floor((bottom - y) / 50), 1)
  ctx.fillStyle = colors.text
  for (const line of wrap(ctx, `“${card.body}”`, width, lines)) {
    ctx.fillText(line, pad, y)
    y += 50
  }

  // The reviewer.
  const hue = nameHue(card.name)
  const ax = pad + 36
  const ay = TEX_H - pad - 36
  const gradient = ctx.createLinearGradient(ax - 36, ay - 36, ax + 36, ay + 36)
  gradient.addColorStop(0, `hsl(${hue} 45% 82%)`)
  gradient.addColorStop(1, `hsl(${hue + 40} 45% 68%)`)
  ctx.beginPath()
  ctx.arc(ax, ay, 36, 0, Math.PI * 2)
  ctx.fillStyle = gradient
  ctx.fill()
  ctx.fillStyle = `hsl(${hue} 35% 22%)`
  ctx.font = `600 26px ${font}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(initials(card.name), ax, ay + 1)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = colors.text
  ctx.font = `600 32px ${font}`
  ctx.fillText(card.name, ax + 56, ay - 6)
  ctx.fillStyle = colors.muted
  ctx.font = `400 26px ${font}`
  ctx.fillText(card.meta, ax + 56, ay + 30)
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: number,
  colors: Theme
) {
  ctx.save()
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2
    const radius = i % 2 === 0 ? r : r * 0.48
    ctx.lineTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius)
  }
  ctx.closePath()
  ctx.fillStyle = colors.starEmpty
  ctx.fill()
  if (fill > 0) {
    ctx.clip()
    ctx.fillStyle = colors.star
    ctx.fillRect(cx - r, cy - r, r * 2 * fill, r * 2)
  }
  ctx.restore()
}

/** Splits text into lines that fit, ending the last one with an ellipsis if it is cut. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, maxLines: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (let i = 0; i < words.length; i++) {
    const next = line ? `${line} ${words[i]}` : words[i]
    if (ctx.measureText(next).width <= width) {
      line = next
      continue
    }
    if (lines.length === maxLines - 1) {
      let cut = line
      while (cut && ctx.measureText(`${cut}…`).width > width) cut = cut.slice(0, -1)
      lines.push(`${cut.trimEnd()}…`)
      return lines
    }
    lines.push(line)
    line = words[i]
  }
  if (line) lines.push(line)
  return lines
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

/** A steady hue per name, so the same customer always gets the same avatar color. */
function nameHue(name: string): number {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 360
  return hash
}
