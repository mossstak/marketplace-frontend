'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Coffee, Loader2, ShoppingBag, Store } from 'lucide-react'
import { api } from '@/api/api'
import { useCart, type CartProduct } from '@/context/CartContext'
import type { RoasterDetails } from '@/types/roaster'
import { getWeeklyProductIndex } from '@/lib/utils'
import { getUserId } from '@/auth/auth'

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

type FeaturedProductData = CartProduct & {
  roaster?: RoasterDetails | null
  sellerName?: string
  roasterName?: string
}

const Hero = () => {
  const [featuredProduct, setFeaturedProduct] =
    useState<FeaturedProductData | null>(null)
  const [roasterInfo, setRoasterInfo] = useState<RoasterDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  const { addToCart } = useCart()

  useEffect(() => {
    const fetchFeaturedCoffeeAndRoaster = async () => {
      try {
        setLoading(true)
        setError('')

        const productRes = await api.get<CartProduct[]>('Product/all')
        const products = productRes.data || []

        if (products.length > 0) {
          const weeklyIndex = getWeeklyProductIndex(products.length)
          const product = products[weeklyIndex]
          setFeaturedProduct(product)

          const sellerId = (product as any).sellerId || (product as any).userId
          if (sellerId) {
            try {
              const roasterRes = await api.get<RoasterDetails>(
                `RoasterProfile/${sellerId}`,
              )
              setRoasterInfo(roasterRes.data)
            } catch {
              // Fallback if roaster profile request fails
            }
          }
        }
      } catch (e: any) {
        const msg =
          e?.response?.data?.message ||
          (typeof e?.response?.data === 'string' ? e.response.data : '') ||
          e?.message ||
          'Failed to load featured coffee.'
        setError(msg)
      } finally {
        setLoading(false)
      }
    }

    fetchFeaturedCoffeeAndRoaster()
  }, [])

  const roasterName =
    roasterInfo?.companyName ||
    (featuredProduct as any)?.roasterName ||
    (featuredProduct as any)?.sellerName ||
    'Artisan Roaster'

  const roasterLink = roasterInfo?.userId
    ? `/roaster/${roasterInfo.userId}__${slugify(roasterName)}`
    : '/roaster'

  return (
    <section className="relative overflow-hidden bg-accent text-foreground transition-colors duration-200 border-b border-border">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:px-8 lg:py-24">
        {/* Left Column: Heading & CTAs */}
        <div>
          <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl font-bold tracking-tight text-cherry leading-[0.98]">
            Find your next <br className="hidden sm:inline" />
            favourite coffee.
          </h1>

          <p className="mt-6 max-w-md text-base sm:text-lg leading-relaxed text-muted-foreground text-pretty">
            Browse independent roasters, discover artisan micro-lots, and order
            beans freshly roasted to order.
          </p>

          <div className="mt-8 flex flex-col md:flex-row md:flex-wrap gap-3">
            <Link
              href="/shop"
              className="group inline-flex h-11 items-center justify-center px-5 text-base font-medium text-foreground transition-colors active:translate-y-px"
            >
              <span className="relative border-b-3 border-black md:border-none after:absolute after:-bottom-0.5 after:left-0 after:h-1 after:w-full after:origin-left after:scale-x-0 after:bg-cherry after:transition-transform after:duration-200 group-hover:after:scale-x-100">
                View All Products
              </span>
            </Link>

            <Link
              href="/roaster"
              className="group inline-flex h-11 items-center justify-center px-5 text-base font-medium text-foreground transition-colors active:translate-y-px"
            >
              <span className="relative border-b-3 border-black md:border-none after:absolute after:-bottom-0.5 after:left-0 after:h-1 after:w-full after:origin-left after:scale-x-0 after:bg-cherry after:transition-transform after:duration-200 group-hover:after:scale-x-100">
                Explore roasters
              </span>
            </Link>
          </div>
        </div>

        {/* Right Column: Featured Coffee Showcase Card */}
        <div className="w-full">
          <div className="relative overflow-hidden rounded-lg border border-foreground/15 bg-card p-5 shadow-xl sm:p-6 transition-colors">
            {/* Top Bar / Badging */}
            <div className="-mx-5 -mt-5 sm:-mx-6 sm:-mt-6 mb-5 flex items-center justify-between border-b border-dashed border-foreground/25 bg-muted px-5 py-3 sm:px-6">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-cherry">
                <Coffee aria-hidden="true" className="size-4" /> Coffee of the
                Week
              </span>
              <span className="rounded-sm border border-foreground/20 px-2 py-0.5 text-xs font-semibold text-foreground">
                Staff Pick
              </span>
            </div>

            {/* Showcase Content */}
            {loading ? (
              <div className="flex h-56 items-center justify-center">
                <Loader2 className="size-8 animate-spin text-muted-foreground" />
              </div>
            ) : error ? (
              <div
                role="status"
                className="flex h-56 flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground"
              >
                <p>This week&apos;s coffee couldn&apos;t load right now.</p>
                <Link
                  href="/shop"
                  className="font-semibold text-cherry underline-offset-4 hover:underline"
                >
                  Browse all coffees
                </Link>
              </div>
            ) : featuredProduct ? (
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                {/* Coffee Thumbnail */}
                <div className="relative aspect-4/3 w-full shrink-0 overflow-hidden rounded-md bg-muted sm:aspect-square sm:w-44">
                  <Image
                    src={
                      (featuredProduct as any)?.images?.[0]?.imageUrl ||
                      (featuredProduct as any)?.imageUrl ||
                      'https://placehold.co/600x600/png?text=Coffee+Beans'
                    }
                    alt={featuredProduct.productName || 'Featured Coffee'}
                    fill
                    priority
                    className="object-cover"
                    sizes="(min-width: 640px) 176px, 100vw"
                  />
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col justify-between space-y-3">
                  <div>
                    {/* Roaster Tag & Link */}
                    <Link
                      href={roasterLink}
                      className="group inline-flex items-center gap-1.5 text-sm font-semibold text-cherry transition hover:underline"
                    >
                      <Store className="size-3.5" />
                      <span>Roasted by {roasterName}</span>
                    </Link>

                    {/* Product Name */}
                    <h2 className="mt-1.5 text-3xl font-bold text-foreground sm:text-4xl">
                      {featuredProduct.productName}
                    </h2>

                    {/* Description */}
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {(featuredProduct as any)?.productDescription ||
                        featuredProduct.description ||
                        'Single-origin roast with balanced acidity and deep tasting notes.'}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-bold tabular-nums text-cherry">
                      £
                      {Number(
                        (featuredProduct as any)?.variants?.[0]?.price ??
                          (featuredProduct as any)?.price ??
                          0,
                      ).toFixed(2)}
                    </span>
                    <span className="text-sm text-muted-foreground">/ bag</span>
                  </div>

                  {/* CTA Actions */}
                  <div className="flex items-center gap-2 pt-1">
                    {(() => {
                      const currentUserId = getUserId()
                      const featuredSellerId =
                        (featuredProduct as any)?.sellerId ||
                        (featuredProduct as any)?.userId ||
                        roasterInfo?.userId
                      const isOwner = Boolean(
                        currentUserId &&
                        featuredSellerId &&
                        currentUserId === featuredSellerId,
                      )

                      if (isOwner) {
                        return (
                          <Link
                            href="/seller/dashboard"
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-primary hover:bg-primary/90 h-11 px-4 text-sm font-bold text-primary-foreground transition"
                          >
                            Your Listing (Dashboard)
                          </Link>
                        )
                      }

                      return (
                        <button
                          type="button"
                          onClick={() => {
                            const firstVariant = (featuredProduct as any)
                              ?.variants?.[0]
                            addToCart(
                              {
                                productId: Number(featuredProduct.id),
                                productName: String(
                                  featuredProduct.productName,
                                ),
                                sellerId:
                                  (featuredProduct as any)?.sellerId ||
                                  (featuredProduct as any)?.userId ||
                                  roasterInfo?.userId,
                                roasterProfileId: roasterInfo?.id
                                  ? Number(roasterInfo.id)
                                  : undefined,
                                variant: {
                                  variantId: firstVariant?.id ?? 0,
                                  size: firstVariant?.size
                                    ? String(firstVariant.size)
                                    : 'Standard',
                                  price: Number(
                                    firstVariant?.price ??
                                      (featuredProduct as any)?.price ??
                                      0,
                                  ),
                                },
                              },
                              1,
                            )
                          }}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-primary hover:bg-primary/90 h-11 px-4 text-sm font-bold text-primary-foreground transition-colors cursor-pointer active:translate-y-px"
                        >
                          <ShoppingBag className="size-4" /> Quick Add
                        </button>
                      )
                    })()}

                    <Link
                      href={`/shop/${featuredProduct.id}`}
                      className="inline-flex items-center justify-center h-11 rounded-md border border-foreground/25 px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-56 items-center justify-center text-sm text-muted-foreground">
                No featured coffee currently available.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
