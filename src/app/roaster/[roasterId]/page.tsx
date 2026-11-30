import Link from 'next/link'
import Image from 'next/image'
import { api } from '@/api/api'
import type { RoasterDetails } from '@/types/roaster'
import type { ProductDetails } from '@/types/product'
import { Card, CardTitle } from '@/components/ui/card'
import { Globe, Instagram, MapPin, ArrowLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}



async function getRoaster(
  roasterIdParam: string,
): Promise<RoasterDetails | null> {
  const decoded = decodeURIComponent(roasterIdParam)
  const candidate = decoded.split('__')[0]

  try {
    const res = await api.get<RoasterDetails>(`/RoasterProfile/${candidate}`)
    if (res.data) return res.data
  } catch {
    // Continue to fallback
  }

  try {
    const resAll = await api.get<RoasterDetails[]>('/RoasterProfile/all')
    const all = resAll.data ?? []
    const match = all.find(
      (r) =>
        r.userId === candidate ||
        String(r.id) === candidate ||
        slugify(r.companyName ?? '') === slugify(decoded) ||
        (r.companyName ?? '').toLowerCase() === decoded.toLowerCase(),
    )
    if (match) return match
  } catch {
    // Network or server error
  }

  return null
}

async function getRoasterProducts(
  roasterUserId: string,
): Promise<ProductDetails[]> {
  try {
    const res = await api.get<ProductDetails[]>('/Product/all')
    const allProducts = res.data ?? []

    return allProducts.filter((product: any) => {
      const sellerId = product?.seller?.sellerId || product?.sellerId || ''
      return sellerId === roasterUserId
    })
  } catch (err) {
    console.error('Failed to fetch roaster products:', err)
    return []
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ roasterId: string }>
}) {
  const { roasterId } = await params
  const roaster = await getRoaster(roasterId)

  if (!roaster) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-4xl font-bold">Roaster Not Found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We couldn&apos;t find the roaster profile you were looking for.
        </p>
        <Link
          href="/roaster"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 "
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to Roasters
        </Link>
      </div>
    )
  }

  const location = [roaster.city, roaster.country].filter(Boolean).join(', ')
  const products = roaster.userId
    ? await getRoasterProducts(roaster.userId)
    : []

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Link
        href="/roaster"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="size-4" /> Back to all roasters
      </Link>

      {/* Roaster Profile Header */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl sm:text-4xl text-foreground break-words">
                {roaster.companyName ?? 'Unnamed Roaster'}
              </h1>
            </div>

            {location && (
              <p className="mt-2 flex items-center gap-1.5 text-base text-muted-foreground">
                <MapPin aria-hidden="true" className="size-4" />
                {location}
              </p>
            )}
          </div>
        </div>

        {roaster.bio && (
          <div className="mt-6 border-t border-border pt-6">
            <h2 className="text-xl text-foreground">
              About
            </h2>
            <p className="mt-2 max-w-prose text-base leading-relaxed text-foreground text-pretty">
              {roaster.bio}
            </p>
          </div>
        )}

        {(roaster.websiteUrl || roaster.instagramUrl) && (
          <div className="mt-6 flex flex-wrap gap-4 border-t border-border pt-6">
            {roaster.websiteUrl && (
              <a
                href={
                  roaster.websiteUrl.startsWith('http')
                    ? roaster.websiteUrl
                    : `https://${roaster.websiteUrl}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-secondary px-4 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-accent"
              >
                <Globe aria-hidden="true" className="size-4" />
                Website
              </a>
            )}

            {roaster.instagramUrl && (
              <a
                href={
                  roaster.instagramUrl.startsWith('http')
                    ? roaster.instagramUrl
                    : `https://${roaster.instagramUrl}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-secondary px-4 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-accent"
              >
                <Instagram aria-hidden="true" className="size-4" />
                Instagram
              </a>
            )}
          </div>
        )}
      </div>

      {/* Available Coffees / Products Section */}
      <div className="mt-10 rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <h2 className="text-xl text-foreground mb-6">
          Our Coffee
        </h2>

        {products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No coffees listed by this roaster yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((item) => {
              const primaryImage =
                (item.images ?? []).find((img) => img.isPrimary && img.imageUrl)
                  ?.imageUrl ||
                (item.images ?? [])[0]?.imageUrl ||
                null

              const prices = (item.variants ?? [])
                .map((v) => v.price)
                .filter((p): p is number => typeof p === 'number')

              const minPrice = prices.length ? Math.min(...prices) : null
              const name = item.productName ?? 'Untitled'
              const productId = item.id

              return (
                <Card
                  className="group w-full rounded-lg border p-0 border-border flex flex-col justify-between overflow-hidden shadow-xs transition hover:shadow-md hover:border-foreground/30"
                  key={productId ?? name}
                >
                  {productId !== undefined ? (
                    <Link href={`/shop/${productId}`}>
                      <div>
                        {/* Product Image Preview */}
                        <div className="relative aspect-square w-full mb-4 overflow-hidden bg-muted ">
                          <Image
                            src={primaryImage ?? 'https://placehold.co/400/png'}
                            alt={name}
                            fill
                            className="object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          />
                        </div>

                        {/* Product Info */}
                        <div className="p-4">
                          <CardTitle className="font-display text-xl mb-1 line-clamp-1">
                            {name}
                          </CardTitle>

                          {roaster.companyName && (
                            <p className="text-sm text-muted-foreground mb-2">
                              Roasted by{' '}
                              <span className="font-medium">
                                {roaster.companyName}
                              </span>
                            </p>
                          )}

                          <div className="flex items-center justify-between text-sm mt-2 pt-3 border-t border-border">
                            <span className="text-muted-foreground">{item.category ?? 'Uncategorized'}</span>
                            {minPrice !== null && (
                              <span className="text-lg font-bold tabular-nums text-cherry">
                                £{minPrice.toFixed(2)}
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
          </div>
        )}
      </div>
    </div>
  )
}
