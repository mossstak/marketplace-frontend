
'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import type { RoasterDetails } from '@/types/roaster'

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export default function RoasterCarousel({
  roasters,
}: {
  roasters: RoasterDetails[]
}) {
  const ITEMS_PER_PAGE = 6
  const [page, setPage] = useState(0)
  const [phase, setPhase] = useState<'idle' | 'out' | 'in'>('idle')
  const totalPages = Math.max(1, Math.ceil(roasters.length / ITEMS_PER_PAGE))

  const visible = useMemo(() => {
    const start = page * ITEMS_PER_PAGE
    return roasters.slice(start, start + ITEMS_PER_PAGE)
  }, [page, roasters])

  useEffect(() => {
    setPage(0)
  }, [roasters.length])

  function go(nextPage: number) {
    if (nextPage === page) return
    setPhase('out')
    window.setTimeout(() => {
      setPage(nextPage)
      setPhase('in')
      window.setTimeout(() => setPhase('idle'), 180)
    }, 180)
  }

  if (!roasters.length) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        No roasters found.
      </div>
    )
  }

  return (
    <div>
      <div
        className={[
          'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6',
          phase === 'out' ? 'opacity-0 translate-y-1' : '',
          phase === 'in' ? 'opacity-100 translate-y-0' : '',
          'transition-[opacity,transform] duration-200 ease-out',
        ].join(' ')}
      >
        {visible.map((r) => {
          return (
            <Link
              key={r.userId}
              href={`/roaster/${r.userId}__${slugify(r.companyName ?? 'Unknown-Roaster')}`}
              className="group relative overflow-hidden rounded-lg border border-border bg-card p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div className="relative flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  {/* Brand Monogram Badge */}
                  <div className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-serif font-bold text-primary-foreground shadow-xs ring-2 ring-primary/10 dark:ring-border">
                    {(r.companyName?.[0] ?? 'R').toUpperCase()}
                  </div>

                  {/* Roaster Info */}
                  <div className="min-w-0">
                    <h3 className="truncate text-xl text-foreground group-hover:text-primary transition-colors">
                      {r.companyName ?? 'Unnamed Roaster'}
                    </h3>
                    {(r.city || r.country) && (
                      <p className="mt-0.5 truncate text-sm text-muted-foreground">
                        {[r.city, r.country].filter(Boolean).join(', ')}
                      </p>
                    )}
                  </div>
                </div>

                {/* Corner link arrow on hover */}
                <div className="shrink-0 p-1.5 rounded-full text-muted-foreground group-hover:text-primary group-hover:bg-muted/80 transition-colors">
                  <ArrowUpRight aria-hidden="true" className="size-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-between border-t border-border/60 pt-4">
          <button
            onClick={() => go(Math.max(0, page - 1))}
            disabled={page === 0}
            className="rounded-lg border border-border bg-card inline-flex h-10 items-center gap-1.5 px-4 text-sm font-semibold text-foreground disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-muted transition active:scale-95 shadow-xs"
          >
            <ChevronLeft aria-hidden="true" className="size-4" /> Previous
          </button>

          <div className="text-sm font-medium tabular-nums text-muted-foreground">
            Page {page + 1} of {totalPages}
          </div>

          <button
            onClick={() => go(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
            className="rounded-lg border border-border bg-card inline-flex h-10 items-center gap-1.5 px-4 text-sm font-semibold text-foreground disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-muted transition active:scale-95 shadow-xs"
          >
            Next <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}