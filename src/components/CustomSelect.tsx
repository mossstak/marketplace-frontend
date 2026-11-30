'use client'

import { useState, useRef, useEffect, useId } from 'react'
import { ChevronDown, Check } from 'lucide-react'

export interface SelectOption<T extends string | number> {
  value: T
  label: string
}

interface CustomSelectProps<T extends string | number> {
  id?: string
  options: SelectOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}

export function CustomSelect<T extends string | number>({
  id,
  options,
  value,
  onChange,
  className = '',
}: CustomSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const listboxId = useId()

  const selectedIndex = options.findIndex((opt) => opt.value === value)
  const selectedOption = options[selectedIndex]

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const open = () => {
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0)
    setIsOpen(true)
  }

  const choose = (index: number) => {
    const option = options[index]
    if (option) onChange(option.value)
    setIsOpen(false)
  }

  // Select-only combobox keyboard model (WAI-ARIA APG): focus stays on the trigger
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (options.length === 0) return
    const last = options.length - 1

    if (!isOpen) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Home', 'End'].includes(e.key)) {
        e.preventDefault()
        open()
        if (e.key === 'Home') setActiveIndex(0)
        if (e.key === 'End') setActiveIndex(last)
      }
      return
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActiveIndex((i) => Math.min(last, i + 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setActiveIndex((i) => Math.max(0, i - 1))
        break
      case 'Home':
        e.preventDefault()
        setActiveIndex(0)
        break
      case 'End':
        e.preventDefault()
        setActiveIndex(last)
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        choose(activeIndex)
        break
      case 'Escape':
        e.preventDefault()
        setIsOpen(false)
        break
      case 'Tab':
        setIsOpen(false)
        break
    }
  }

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {/* Trigger Button */}
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={
          isOpen ? `${listboxId}-option-${activeIndex}` : undefined
        }
        onClick={() => (isOpen ? setIsOpen(false) : open())}
        onKeyDown={onKeyDown}
        className="flex items-center justify-between gap-3 rounded-lg border border-input bg-card h-11 px-4 text-sm font-medium text-foreground shadow-2xs transition hover:border-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
      >
        <span>{selectedOption?.label ?? 'Select…'}</span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 text-muted-foreground transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Custom Dropdown Menu */}
      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={id}
          className="absolute left-0 z-50 mt-1.5 min-w-full w-max overflow-hidden rounded-xl border border-border bg-card p-1 shadow-lg animate-in fade-in-0 zoom-in-95 duration-100"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value
            const isActive = index === activeIndex
            return (
              <li
                key={String(option.value)}
                id={`${listboxId}-option-${index}`}
                role="option"
                aria-selected={isSelected}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(index)}
                className={`flex min-h-10 items-center justify-between gap-4 rounded-lg px-3 text-sm cursor-pointer transition ${
                  isSelected
                    ? 'bg-cherry/10 text-cherry font-semibold'
                    : 'text-foreground'
                } ${isActive ? 'ring-2 ring-inset ring-ring' : ''} ${
                  !isSelected && isActive ? 'bg-accent' : ''
                }`}
              >
                <span>{option.label}</span>
                {isSelected && (
                  <Check aria-hidden="true" className="size-3.5 text-cherry" />
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
