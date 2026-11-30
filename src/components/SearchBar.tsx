'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Search, X } from 'lucide-react'

export default function SearchBar() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get('q') || ''

  const [query, setQuery] = useState(initialQuery)
  const [, startTransition] = useTransition()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim()

    startTransition(() => {
      if (trimmed) {
        router.push(`/shop?q=${encodeURIComponent(trimmed)}`)
      } else {
        router.push('/shop')
      }
    })
  }

  const handleClear = () => {
    setQuery('')
    router.push('/shop')
  }

  return (
    <form
      onSubmit={handleSearch}
      role="search"
      className="relative w-full max-w-xs sm:max-w-sm"
    >
      <label htmlFor="site-search" className="sr-only">
        Search coffees, origins or roasters
      </label>
      <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />

      <input
        id="site-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search coffees, roasters…"
        className="w-full h-10 rounded-full bg-card border border-input pl-9 pr-10 py-1.5 text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition [&::-webkit-search-cancel-button]:hidden"
      />

      {query && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex size-7 items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-accent"
        >
          <X className="size-4" />
        </button>
      )}
    </form>
  )
}
