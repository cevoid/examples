import { useEffect, useId, useRef, useState } from 'react'

interface SortMenuProps<T extends string> {
  label: string
  value: T
  options: Record<T, string>
  onChange: (value: T) => void
}

/**
 * A select-style dropdown: a button that opens a listbox.
 * Arrow keys move, Enter or Space picks, Escape or a click outside closes.
 */
export function SortMenu<T extends string>({ label, value, options, onChange }: SortMenuProps<T>) {
  const entries = Object.entries(options) as [T, string][]
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) {
      return
    }
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    listRef.current?.focus()
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const openMenu = () => {
    setActive(
      Math.max(
        0,
        entries.findIndex(([key]) => key === value)
      )
    )
    setOpen(true)
  }

  const choose = (key: T) => {
    onChange(key)
    setOpen(false)
    buttonRef.current?.focus()
  }

  const onListKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, entries.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Home') {
      e.preventDefault()
      setActive(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setActive(entries.length - 1)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      choose(entries[active][0])
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false)
      buttonRef.current?.focus()
    }
  }

  return (
    <div className="cr-select" ref={rootRef}>
      <span id={`${id}-label`} className="cr-select-label">
        {label}
      </span>
      <button
        ref={buttonRef}
        type="button"
        className="cr-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            openMenu()
          }
        }}
      >
        <span id={`${id}-value`}>{options[value]}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      </button>

      {open && (
        <ul
          ref={listRef}
          className="cr-select-menu"
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${id}-label`}
          aria-activedescendant={`${id}-${active}`}
          onKeyDown={onListKeyDown}
        >
          {entries.map(([key, text], index) => (
            // biome-ignore lint/a11y/useKeyWithClickEvents: the listbox handles the keyboard for its options.
            <li
              key={key}
              id={`${id}-${index}`}
              role="option"
              aria-selected={key === value}
              data-active={index === active || undefined}
              onPointerMove={() => setActive(index)}
              onClick={() => choose(key)}
            >
              {text}
              {key === value && (
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  <path d="M3 7.2l2.6 2.6L11 4.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
