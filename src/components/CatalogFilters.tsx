'use client'

import {
  SlidersHorizontal,
  RotateCcw,
  ArrowUpDown,
  Globe,
  Store,
  Flame,
  Sparkles,
  X,
} from 'lucide-react'
import type { RoasterDetails } from '@/types/roaster'
import { COFFEE_PROCESSES } from '@/lib/coffee'

export type SortOption =
  | 'default'
  | 'price-asc'
  | 'price-desc'
  | 'name-asc'
  | 'name-desc'
  | 'newest'

const PROCESSES = COFFEE_PROCESSES

interface CatalogFiltersProps {
  roasters: RoasterDetails[]
  roasterMap: Map<string, string>
  availableOrigins: string[]
  availableRoastLevels: string[]
  selectedRoaster: string
  setSelectedRoaster: (val: string) => void
  selectedRoastLevel: string
  setSelectedRoastLevel: (val: string) => void
  selectedProcess: string
  setSelectedProcess: (val: string) => void
  selectedOrigin: string
  setSelectedOrigin: (val: string) => void
  minPriceInput: string
  setMinPriceInput: (val: string) => void
  maxPriceInput: string
  setMaxPriceInput: (val: string) => void
  sortBy: SortOption
  setSortBy: (val: SortOption) => void
  showFiltersMobile: boolean
  setShowFiltersMobile: React.Dispatch<React.SetStateAction<boolean>>
  activeFilterCount: number
  resetFilters: () => void
}

export default function CatalogFilters({
  roasters,
  roasterMap,
  availableOrigins,
  availableRoastLevels,
  selectedRoaster,
  setSelectedRoaster,
  selectedRoastLevel,
  setSelectedRoastLevel,
  selectedProcess,
  setSelectedProcess,
  selectedOrigin,
  setSelectedOrigin,
  minPriceInput,
  setMinPriceInput,
  maxPriceInput,
  setMaxPriceInput,
  sortBy,
  setSortBy,
  showFiltersMobile,
  setShowFiltersMobile,
  activeFilterCount,
  resetFilters,
}: CatalogFiltersProps) {
  return (
    <div className="mb-6 rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs">
      {/* Mobile Toggle */}
      <div className="flex sm:hidden items-center justify-between mb-2">
        <button
          type="button"
          onClick={() => setShowFiltersMobile((prev) => !prev)}
          aria-expanded={showFiltersMobile}
          aria-controls="catalog-filters"
          className="flex h-10 items-center gap-2 px-4 rounded-lg border border-border text-sm font-semibold bg-secondary text-foreground hover:bg-accent"
        >
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          <span>Filters & Sort</span>
          {activeFilterCount > 0 && (
            <span className="ml-1 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground text-xs min-w-5 h-5 px-1 font-bold tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="h-10 px-2 text-sm font-semibold text-cherry hover:underline flex items-center gap-1"
          >
            <RotateCcw aria-hidden="true" className="size-4" /> Reset
          </button>
        )}
      </div>

      {/* Dropdown Filters Toolbar */}
      <div
        id="catalog-filters"
        className={`${
          showFiltersMobile ? 'flex' : 'hidden'
        } sm:flex flex-wrap items-center gap-3`}
      >
        {/* Roast Level */}
        <div className="flex-1 min-w-[140px] max-w-[180px]">
          <label htmlFor="filter-roast-level" className="block text-sm font-semibold text-foreground mb-1">
            Roast Level
          </label>
          <div className="relative">
            <select
              id="filter-roast-level"
              value={selectedRoastLevel}
              onChange={(e) => setSelectedRoastLevel(e.target.value)}
              className="w-full appearance-none h-10 rounded-lg border border-input bg-card px-3 pr-9 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="All">All Roast Levels</option>
              {availableRoastLevels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
            <Flame aria-hidden="true" className="absolute right-3 top-3 size-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        {/* Roaster */}
        <div className="flex-1 min-w-[150px] max-w-[220px]">
          <label htmlFor="filter-roaster" className="block text-sm font-semibold text-foreground mb-1">
            Roaster
          </label>
          <div className="relative">
            <select
              id="filter-roaster"
              value={selectedRoaster}
              onChange={(e) => setSelectedRoaster(e.target.value)}
              className="w-full appearance-none h-10 rounded-lg border border-input bg-card px-3 pr-9 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="All">All Roasters</option>
              {roasters
                .filter((r) => r.userId && r.companyName)
                .map((r) => (
                  <option key={r.userId} value={r.userId}>
                    {r.companyName}
                  </option>
                ))}
            </select>
            <Store aria-hidden="true" className="absolute right-3 top-3 size-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        {/* Coffee Process */}
        <div className="flex-1 min-w-[140px] max-w-[180px]">
          <label htmlFor="filter-process" className="block text-sm font-semibold text-foreground mb-1">
            Process
          </label>
          <div className="relative">
            <select
              id="filter-process"
              value={selectedProcess}
              onChange={(e) => setSelectedProcess(e.target.value)}
              className="w-full appearance-none h-10 rounded-lg border border-input bg-card px-3 pr-9 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="All">All Processes</option>
              {PROCESSES.map((proc) => (
                <option key={proc} value={proc}>
                  {proc}
                </option>
              ))}
            </select>
            <Sparkles aria-hidden="true" className="absolute right-3 top-3 size-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        {/* Origin */}
        {availableOrigins.length > 0 && (
          <div className="flex-1 min-w-[140px] max-w-[180px]">
            <label htmlFor="filter-origin" className="block text-sm font-semibold text-foreground mb-1">
              Origin
            </label>
            <div className="relative">
              <select
                id="filter-origin"
              value={selectedOrigin}
                onChange={(e) => setSelectedOrigin(e.target.value)}
                className="w-full appearance-none h-10 rounded-lg border border-input bg-card px-3 pr-9 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="All">All Origins</option>
                {availableOrigins.map((orig) => (
                  <option key={orig} value={orig}>
                    {orig}
                  </option>
                ))}
              </select>
              <Globe aria-hidden="true" className="absolute right-3 top-3 size-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>
        )}

        {/* Price Inputs */}
        <div className="flex-1 min-w-[180px] max-w-[220px]">
          <label htmlFor="filter-price-min" className="block text-sm font-semibold text-foreground mb-1">
            Price Range (£)
          </label>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min="0"
              step="1"
              placeholder="Min"
              inputMode="decimal"
              id="filter-price-min"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              className="w-full h-10 rounded-lg border border-input bg-card px-3 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <span aria-hidden="true" className="text-muted-foreground text-sm">–</span>
            <input
              type="number"
              min="0"
              step="1"
              placeholder="Max"
              inputMode="decimal"
              id="filter-price-max"
              aria-label="Maximum price"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              className="w-full h-10 rounded-lg border border-input bg-card px-3 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        {/* Sort By */}
        <div className="flex-1 min-w-[150px] max-w-[200px] ml-auto">
          <label htmlFor="filter-sort-by" className="block text-sm font-semibold text-foreground mb-1">
            Sort By
          </label>
          <div className="relative">
            <select
              id="filter-sort-by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full appearance-none h-10 rounded-lg border border-input bg-card px-3 pr-9 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="default">Featured (Default)</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
              <option value="newest">Newest Roast</option>
            </select>
            <ArrowUpDown aria-hidden="true" className="absolute right-3 top-3 size-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Active Filter Pills */}
      {activeFilterCount > 0 && (
        <div className="mt-4 pt-3 border-t border-border flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground font-semibold">Active filters:</span>

          {selectedRoastLevel !== 'All' && (
            <span className="inline-flex items-center gap-1 pl-3 pr-1 py-0.5 rounded-full bg-muted border border-border text-foreground">
              Roast Level: <strong>{selectedRoastLevel}</strong>
              <button
                type="button"
                onClick={() => setSelectedRoastLevel('All')}
                className="ml-0.5 inline-flex size-6 items-center justify-center rounded-full hover:bg-destructive/10 hover:text-destructive"
                aria-label="Remove roast level filter"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </span>
          )}

          {selectedRoaster !== 'All' && (
            <span className="inline-flex items-center gap-1 pl-3 pr-1 py-0.5 rounded-full bg-muted border border-border text-foreground">
              Roaster: <strong>{roasterMap.get(selectedRoaster) ?? selectedRoaster}</strong>
              <button
                type="button"
                onClick={() => setSelectedRoaster('All')}
                className="ml-0.5 inline-flex size-6 items-center justify-center rounded-full hover:bg-destructive/10 hover:text-destructive"
                aria-label="Remove roaster filter"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </span>
          )}

          {selectedProcess !== 'All' && (
            <span className="inline-flex items-center gap-1 pl-3 pr-1 py-0.5 rounded-full bg-muted border border-border text-foreground">
              Process: <strong>{selectedProcess}</strong>
              <button
                type="button"
                onClick={() => setSelectedProcess('All')}
                className="ml-0.5 inline-flex size-6 items-center justify-center rounded-full hover:bg-destructive/10 hover:text-destructive"
                aria-label="Remove process filter"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </span>
          )}

          {selectedOrigin !== 'All' && (
            <span className="inline-flex items-center gap-1 pl-3 pr-1 py-0.5 rounded-full bg-muted border border-border text-foreground">
              Origin: <strong>{selectedOrigin}</strong>
              <button
                type="button"
                onClick={() => setSelectedOrigin('All')}
                className="ml-0.5 inline-flex size-6 items-center justify-center rounded-full hover:bg-destructive/10 hover:text-destructive"
                aria-label="Remove origin filter"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </span>
          )}

          {(minPriceInput || maxPriceInput) && (
            <span className="inline-flex items-center gap-1 pl-3 pr-1 py-0.5 rounded-full bg-muted border border-border text-foreground">
              Price: <strong>{minPriceInput ? `£${minPriceInput}` : '£0'} - {maxPriceInput ? `£${maxPriceInput}` : 'Any'}</strong>
              <button
                type="button"
                onClick={() => {
                  setMinPriceInput('')
                  setMaxPriceInput('')
                }}
                className="ml-0.5 inline-flex size-6 items-center justify-center rounded-full hover:bg-destructive/10 hover:text-destructive"
                aria-label="Remove price filter"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </span>
          )}

          {sortBy !== 'default' && (
            <span className="inline-flex items-center gap-1 pl-3 pr-1 py-0.5 rounded-full bg-muted border border-border text-foreground">
              Sorted
              <button
                type="button"
                onClick={() => setSortBy('default')}
                className="ml-0.5 inline-flex size-6 items-center justify-center rounded-full hover:bg-destructive/10 hover:text-destructive"
                aria-label="Reset sort"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={resetFilters}
            className="ml-auto inline-flex h-8 items-center gap-1 text-sm font-semibold text-cherry hover:underline"
          >
            <RotateCcw aria-hidden="true" className="size-4" /> Clear all
          </button>
        </div>
      )}
    </div>
  )
}