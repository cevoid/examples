'use client'

import { useEffect, useRef, useState } from 'react'
import {
  BackSide,
  CanvasTexture,
  FrontSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer
} from 'three'
import { CARD_H, CARD_W, drawBack, drawCard, smoothstep, TEX_H, TEX_W, type TestimonialCard, type Theme, themes } from './cardArt'

export type OrbitCard = TestimonialCard

/* Room between cards on the ring, in world units. */
const GAP = 0.4
/* Radians per second while the ring turns by itself. */
const AUTO_SPEED = 0.11


/**
 * The ring of testimonial cards. Each card is drawn on a 2D canvas and used as a
 * texture on a plane in three.js, so the text is the same text the server rendered.
 * Drag to turn it, click a card to bring it to the front, or use the buttons.
 */
export function OrbitStage({ cards }: { cards: OrbitCard[] }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const controls = useRef<{ step: (by: number) => void; setPaused: (paused: boolean) => void } | null>(null)
  const [paused, setPaused] = useState(false)
  const [state, setState] = useState<'loading' | 'ready' | 'fallback'>('loading')

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return
    const section = stage.closest('section')

    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      setState('fallback')
      section?.setAttribute('data-fallback', '')
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    // The cards take their colors from the section's custom properties, so a theme is just CSS.
    const theme = (): Theme => {
      const css = getComputedStyle(stage)
      const value = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
      const base = themes.light
      return {
        surface: value('--cto-surface', base.surface),
        back: value('--cto-back', base.back),
        border: value('--cto-border', base.border),
        text: value('--cto-text', base.text),
        muted: value('--cto-muted', base.muted),
        star: value('--ct-star', base.star),
        starEmpty: value('--ct-star-empty', base.starEmpty)
      }
    }
    const fontFamily = getComputedStyle(stage).fontFamily

    const scene = new Scene()
    const camera = new PerspectiveCamera(30, 1, 0.1, 100)
    const ring = new Group()
    scene.add(ring)

    const n = cards.length
    const radius = Math.max((n * (CARD_W + GAP)) / (2 * Math.PI), 2.2)
    const step = (2 * Math.PI) / n
    const geometry = new PlaneGeometry(CARD_W, CARD_H)
    const anisotropy = renderer.capabilities.getMaxAnisotropy()

    const backCanvas = document.createElement('canvas')
    backCanvas.width = TEX_W / 4
    backCanvas.height = TEX_H / 4
    const backTexture = new CanvasTexture(backCanvas)
    backTexture.colorSpace = SRGBColorSpace

    const items = cards.map((card, i) => {
      const art = document.createElement('canvas')
      art.width = TEX_W
      art.height = TEX_H
      const texture = new CanvasTexture(art)
      texture.colorSpace = SRGBColorSpace
      texture.anisotropy = anisotropy

      const front = new Mesh(
        geometry,
        new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, side: FrontSide })
      )
      const back = new Mesh(
        geometry,
        new MeshBasicMaterial({ map: backTexture, transparent: true, depthWrite: false, side: BackSide })
      )
      // The reflection: the same card upside down below the ring, faded by the stage's mask.
      const mirror = new Mesh(
        geometry,
        new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, side: FrontSide })
      )
      mirror.scale.y = -1
      mirror.position.y = -CARD_H - 0.08

      const holder = new Group()
      holder.add(front, back, mirror)
      const angle = i * step
      holder.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius)
      holder.rotation.y = angle
      ring.add(holder)
      return { card, art, texture, holder, front, back, mirror, angle, lift: 0 }
    })

    const paint = () => {
      const colors = theme()
      drawBack(backCanvas, colors)
      backTexture.needsUpdate = true
      for (const item of items) {
        drawCard(item.art, item.card, colors, fontFamily)
        item.texture.needsUpdate = true
      }
    }

    // Draw once the page font is in, so the cards use it too.
    let disposed = false
    Promise.all([
      document.fonts.load(`600 40px ${fontFamily}`),
      document.fonts.load(`400 34px ${fontFamily}`)
    ])
      .catch(() => undefined)
      .then(() => {
        if (disposed) return
        paint()
        setState('ready')
        section?.setAttribute('data-3d', '')
      })

    // Motion: the ring turns by itself, follows a drag, and eases to a card when asked.
    let angle = 0
    let velocity = 0
    let target: number | null = null
    let dragging = false
    let autoPaused = reducedMotion.matches
    let holdUntil = 0
    let lastX = 0
    let lastMove = 0
    let dragDistance = 0
    const pointer = new Vector2(0, 0)
    const parallax = new Vector2(0, 0)
    const raycaster = new Raycaster()
    let hovered: (typeof items)[number] | null = null
    setPaused(autoPaused)

    const goTo = (index: number) => {
      // Take the short way round.
      let goal = index * step
      const turns = Math.round((angle - goal) / (2 * Math.PI))
      goal += turns * 2 * Math.PI
      target = goal
      holdUntil = performance.now() + 4000
    }
    controls.current = {
      step: (by) => goTo(Math.round((target ?? angle) / step) + by),
      setPaused: (value) => {
        autoPaused = value
      }
    }

    const onPointerDown = (event: PointerEvent) => {
      dragging = true
      dragDistance = 0
      lastX = event.clientX
      lastMove = performance.now()
      target = null
      canvas.setPointerCapture(event.pointerId)
    }
    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
      if (!dragging) return
      const now = performance.now()
      const dx = event.clientX - lastX
      const turn = (dx / rect.width) * 2.2
      angle -= turn
      velocity = -turn / Math.max((now - lastMove) / 1000, 0.008)
      dragDistance += Math.abs(dx)
      lastX = event.clientX
      lastMove = now
    }
    const onPointerUp = (event: PointerEvent) => {
      if (!dragging) return
      dragging = false
      holdUntil = performance.now() + 2500
      canvas.releasePointerCapture(event.pointerId)
      // A click without a drag brings the card under the pointer to the front.
      if (dragDistance < 4 && hovered) goTo(items.indexOf(hovered))
      // When paused, settle on the nearest card in the direction of the throw.
      else if (autoPaused) goTo(Math.round((angle + velocity * 0.25) / step))
    }
    const onPointerLeave = () => pointer.set(0, 0)
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerUp)
    canvas.addEventListener('pointerleave', onPointerLeave)

    const resize = () => {
      const { width, height } = stage.getBoundingClientRect()
      if (!width || !height) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      // Pull back on narrow screens so the front card fits.
      const fit = (CARD_W * 1.5) / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect)
      camera.userData.distance = Math.max(4.5, fit) + radius
      camera.updateProjectionMatrix()
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(stage)
    resize()

    let last = performance.now()
    let visible = true
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) last = performance.now()
    })
    intersection.observe(stage)

    let frame = 0
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (!visible || document.hidden) return
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now

      if (target !== null) {
        // A critically damped spring towards the chosen card.
        const k = reducedMotion.matches ? 60 : 9
        velocity += (-(angle - target) * k * k - 2 * k * velocity) * dt
        angle += velocity * dt
        if (Math.abs(angle - target) < 0.0005 && Math.abs(velocity) < 0.001) {
          angle = target
          velocity = 0
          target = null
        }
      } else if (!dragging) {
        const cruise = autoPaused || now < holdUntil || hovered ? 0 : AUTO_SPEED
        velocity += (cruise - velocity) * Math.min(dt * 2.4, 1)
        angle += velocity * dt
      }
      ring.rotation.y = -angle

      // Hover: lift the card under the pointer.
      raycaster.setFromCamera(pointer, camera)
      const hit = pointer.lengthSq() > 0 ? raycaster.intersectObjects(items.map((item) => item.front))[0] : undefined
      hovered = hit ? (items.find((item) => item.front === hit.object) ?? null) : null
      canvas.style.cursor = dragging ? 'grabbing' : hovered ? 'pointer' : 'grab'

      for (const item of items) {
        const facing = Math.cos(item.angle - angle)
        const front = smoothstep(-0.35, 0.95, facing)
        item.lift += ((item === hovered ? 1 : 0) - item.lift) * Math.min(dt * 10, 1)
        item.holder.scale.setScalar(1 + item.lift * 0.04)
        ;(item.front.material as MeshBasicMaterial).opacity = 0.18 + front * 0.82
        ;(item.mirror.material as MeshBasicMaterial).opacity = (0.04 + front * 0.12) * (1 - item.lift * 0.3)
        ;(item.back.material as MeshBasicMaterial).opacity = 0.55
      }

      parallax.lerp(pointer, Math.min(dt * 3, 1))
      const distance = camera.userData.distance as number
      camera.position.set(parallax.x * 0.6, 0.95 + parallax.y * 0.3, distance)
      camera.lookAt(0, -0.55, 0)
      renderer.render(scene, camera)
    }
    frame = requestAnimationFrame(tick)

    const onMotion = () => {
      autoPaused = reducedMotion.matches
      setPaused(autoPaused)
    }
    reducedMotion.addEventListener('change', onMotion)

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      intersection.disconnect()
      reducedMotion.removeEventListener('change', onMotion)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      for (const item of items) {
        item.texture.dispose()
        for (const mesh of [item.front, item.back, item.mirror]) (mesh.material as MeshBasicMaterial).dispose()
      }
      backTexture.dispose()
      geometry.dispose()
      renderer.dispose()
      controls.current = null
    }
  }, [cards])

  if (state === 'fallback') return null

  return (
    <div className="cto-stage" ref={stageRef} data-state={state}>
      <canvas ref={canvasRef} className="cto-canvas" aria-hidden="true" />
      <div className="cto-controls">
        <button type="button" className="cto-button" onClick={() => controls.current?.step(-1)}>
          <span aria-hidden="true">←</span>
          <span className="cto-sr">Previous testimonial</span>
        </button>
        <button
          type="button"
          className="cto-button cto-play"
          aria-pressed={paused}
          onClick={() => {
            controls.current?.setPaused(!paused)
            setPaused(!paused)
          }}
        >
          {paused ? 'Play' : 'Pause'}
        </button>
        <button type="button" className="cto-button" onClick={() => controls.current?.step(1)}>
          <span aria-hidden="true">→</span>
          <span className="cto-sr">Next testimonial</span>
        </button>
      </div>
    </div>
  )
}
