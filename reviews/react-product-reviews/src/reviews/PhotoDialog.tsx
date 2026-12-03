import { useEffect, useRef } from 'react'
import type { ReviewPhoto } from './photos'
import { Stars } from './Stars'

/** The photos the dialog steps through, and the one it shows. */
export interface PhotoViewer {
  photos: ReviewPhoto[]
  index: number
}

/** Opens the viewer on a photo, among the photos around it. */
export function openViewer(photos: ReviewPhoto[], photo: ReviewPhoto): PhotoViewer {
  return {
    photos,
    index: Math.max(
      0,
      photos.findIndex((p) => p.media.id === photo.media.id)
    )
  }
}

/** Moves the viewer by a number of photos, wrapping at the ends. */
export function stepViewer(viewer: PhotoViewer, by: number): PhotoViewer {
  const count = viewer.photos.length
  return { ...viewer, index: (viewer.index + by + count) % count }
}

interface PhotoDialogProps {
  viewer: PhotoViewer | null
  onStep: (by: number) => void
  onClose: () => void
}

/**
 * A review photo at full size, with its review, in a native <dialog>. The arrow buttons and the Left and Right
 * keys step through the other photos; Escape and a click on the backdrop close it.
 */
export function PhotoDialog({ viewer, onStep, onClose }: PhotoDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const photo = viewer?.photos[viewer.index]
  const count = viewer?.photos.length ?? 0

  useEffect(() => {
    const dialog = ref.current
    if (photo && !dialog?.open) dialog?.showModal()
    if (!photo && dialog?.open) dialog.close()
  }, [photo])

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes a modal dialog natively, and the arrow keys step.
    <dialog
      ref={ref}
      className="cr-dialog"
      aria-label="Customer photo"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      onKeyDown={(event) => {
        if (count < 2) return
        if (event.key === 'ArrowLeft') onStep(-1)
        if (event.key === 'ArrowRight') onStep(1)
      }}
    >
      {viewer && photo && (
        <div className="cr-dialog-body">
          <div className="cr-dialog-media">
            <img key={photo.media.id} src={photo.media.url} alt={photo.media.alt ?? ''} />
            {count > 1 && (
              <>
                <button type="button" className="cr-dialog-arrow cr-dialog-prev" onClick={() => onStep(-1)}>
                  <span aria-hidden="true">‹</span>
                  <span className="cr-visually-hidden">Previous photo</span>
                </button>
                <button type="button" className="cr-dialog-arrow cr-dialog-next" onClick={() => onStep(1)}>
                  <span aria-hidden="true">›</span>
                  <span className="cr-visually-hidden">Next photo</span>
                </button>
              </>
            )}
          </div>

          <div className="cr-dialog-review">
            {count > 1 && (
              <p className="cr-dialog-count" aria-live="polite">
                Photo {viewer.index + 1} of {count}
              </p>
            )}
            <Stars rating={photo.review.rating} size={13} />
            {photo.review.title && <h3 className="cr-review-title">{photo.review.title}</h3>}
            {photo.review.body && <p className="cr-review-body">{photo.review.body}</p>}
            <span className="cr-author">{photo.review.reviewer.display_name}</span>
          </div>

          <button type="button" className="cr-dialog-close" onClick={onClose}>
            <span aria-hidden="true">×</span>
            <span className="cr-visually-hidden">Close</span>
          </button>
        </div>
      )}
    </dialog>
  )
}
