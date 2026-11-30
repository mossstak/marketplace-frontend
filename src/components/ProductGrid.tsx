'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Coffee, Flame, RotateCcw } from 'lucide-react'
import { Card, CardTitle } from '@/components/ui/card'
import type { ProductDetails } from '@/types/product'

interface ProductGridProps {
  products: ProductDetails[]
  roasterMap: Map<string, string>
  error?: string
  onResetFilters: () => void
}

export default function ProductGrid({
  products,
  roasterMap,
  error,
  onResetFilters,
}: ProductGridProps) {
  if (!error && products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-12 text-center max-w-md mx-auto my-8">
        <Coffee aria-hidden="true" className="size-10 text-muted-foreground mx-auto mb-3" />
        <h3 className="font-bold text-base text-foreground mb-1">
          No matching coffees found
        </h3>
        <p className="text-sm text-muted-foreground mb-6">
          Try adjusting or resetting your filters to see more coffee roasts.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-10 px-4 text-sm transition cursor-pointer shadow-xs"
        >
          <RotateCcw className="size-3.5" /> Reset All Filters
        </button>
      </div>
    )
  }

  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
      {products.map((product) => {
        const productId = product.id
        const name = product.productName ?? 'Untitled'
        const variants = product.variants ?? []
        const prices = variants
          .map((v) => v.price)
          .filter((p): p is number => typeof p === 'number')
        const minPrice = prices.length ? Math.min(...prices) : null

        const sellerId =
          (product as any)?.seller?.sellerId || (product as any)?.sellerId || ''
        const roasterName = roasterMap.get(sellerId)

        const primaryImage =
          (product.images ?? []).find((img) => img.isPrimary && img.imageUrl)
            ?.imageUrl ||
          (product.images ?? [])[0]?.imageUrl ||
          null

        const origin = (product as any).origin || (product as any).Origin
        const roastLevel =
          (product as any).roastLevel || (product as any).RoastLevel

        return (
          <Card
            className="group w-full max-w-sm rounded-lg border p-0 gap-0 border-border flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md hover:border-foreground/30 transition bg-card text-card-foreground"
            key={productId ?? name}
          >
            {productId !== undefined ? (
              <Link href={`/shop/${productId}`} className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                <div>
                  <div className="relative aspect-square w-full mb-3 overflow-hidden border-b border-border bg-muted ">
                    {primaryImage ? (
                      <Image
                        src={primaryImage}
                        alt={name}
                        fill
                        className="object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      />
                    ) : (
                      <div className="flex size-full flex-col items-center justify-center p-6 text-center select-none">
                        <span className="text-lg font-semibold text-muted-foreground line-clamp-2 max-w-[85%]">
                          {name}
                        </span>
                      </div>
                    )}

                    {origin ? (
                      <span className="absolute top-0 left-0 bg-primary text-primary-foreground text-sm font-semibold px-3 py-1 rounded-br-md flex items-center gap-1">
                        {origin}
                      </span>
                    ) : (
                      <span className="absolute top-0 left-0 bg-primary text-primary-foreground text-sm font-semibold px-3 py-1 rounded-br-md flex items-center gap-1">
                        Artisan Roast
                      </span>
                    )}
                  </div>

                  <div className="p-4 pt-1">
                    <CardTitle className="mb-1 text-xl line-clamp-1">
                      {name}
                    </CardTitle>

                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                      {roasterName ? (
                        <span className="truncate">
                          Roasted by{' '}
                          <span className="font-medium text-foreground">
                            {roasterName}
                          </span>
                        </span>
                      ) : (
                        <span>Artisan Roast</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-sm mt-3 pt-2.5 border-t border-dashed border-border">
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium px-2 py-0.5 rounded-md bg-muted border border-border">
                        <strong className="font-semibold text-foreground">
                          {roastLevel || 'Unspecified'}
                          <span className="text-muted-foreground font-normal">
                            {' '}
                            Roast
                          </span>
                        </strong>
                      </span>
                      {minPrice !== null && (
                        <span className="text-lg font-bold tabular-nums text-cherry whitespace-nowrap">
                          <span className="text-sm font-medium text-muted-foreground">from </span>£{minPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground p-4">
                Missing product id.
              </p>
            )}
          </Card>
        )
      })}
    </ul>
  )
}
