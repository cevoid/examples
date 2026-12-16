'use client'

import { useEffect, useState } from 'react'

/**
 * Previous and next buttons for a row that scrolls sideways. Each press moves about
 * one card; a button is disabled at its end of the row. Renders nothing until it has
 * found the row, so the server HTML never shows buttons that can't work.
 */
export function RowArrows({ listId }: { listId: string }) {
  const [list, setList] = useState<HTMLElement | null>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  useEffect(() => {
    const el = document.getElementById(listId)
    if (!el) return
    setList(el)
    const update = () => {
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
      setAtStart(el.scrollLeft <= 1)
      setAtEnd(end)
      // The row fades out at its right edge until the end, in testimonials.css.
      el.toggleAttribute('data-end', end)
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    // The row's width changes with the window, fonts and layout: recheck the ends.
    const resize = new ResizeObserver(update)
    resize.observe(el)
    return () => {
      el.removeEventListener('scroll', update)
      resize.disconnect()
    }
  }, [listId])

  if (!list) return null

  const step = (direction: number) => {
    const card = list.firstElementChild as HTMLElement | null
    const by = card ? card.getBoundingClientRect().width : list.clientWidth * 0.8
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    list.scrollBy({ left: direction * by, behavior: smooth ? 'smooth' : 'auto' })
  }

  return (
    <div className="ct-arrows">
      <button type="button" className="ct-arrow" onClick={() => step(-1)} disabled={atStart} aria-controls={listId}>
        <span aria-hidden="true">←</span>
        <span className="ct-sr">Previous testimonials</span>
      </button>
      <button type="button" className="ct-arrow" onClick={() => step(1)} disabled={atEnd} aria-controls={listId}>
        <span aria-hidden="true">→</span>
        <span className="ct-sr">Next testimonials</span>
      </button>
    </div>
  )
}
