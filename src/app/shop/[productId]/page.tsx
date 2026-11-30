import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft } from 'lucide-react'
import { notFound } from 'next/navigation'
import ProductDetailClient from '@/components/ProductDetailClient'
import type { CartProduct } from '@/context/CartContext'
import type { ProductDetails } from '@/types/product'

type ApiRoaster = {
  id?: number
  userId: string
  companyName?: string | null
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')

const formatList = (value?: string | string[] | null) => {
  if (!value) return 'N/A'
  return Array.isArray(value)
    ? value.length
      ? value.join(', ')
      : 'N/A'
    : value
}

const formatDate = (value?: string | null) => {
  if (!value) return 'N/A'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { cache: 'no-store' })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

export const dynamic = 'force-dynamic'

interface ProductPageProps {
  params: Promise<{ productId: string }>
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { productId } = await params

  const rawBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
  const baseUrl = rawBaseUrl.replace(/\/+$/, '')

  const product = await getJson<ProductDetails>(
    `${baseUrl}/Product/${productId}`,
  )
  if (!product) notFound()

  const sellerId = product.seller?.sellerId
  const roaster = sellerId
    ? await getJson<ApiRoaster>(`${baseUrl}/RoasterProfile/${sellerId}`)
    : null

  const roasterHref = sellerId
    ? `/roaster/${sellerId}__${slugify(roaster?.companyName ?? 'unknown-roaster')}`
    : null

  const images = (product.images ?? [])
    .map((img, i) => ({
      key: img.imageUrl ?? `img-${i}`,
      url: img.imageUrl ?? '',
      isPrimary: Boolean(img.isPrimary),
    }))
    .filter((img) => img.url)
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary))

  const primaryImage = images[0]

  const variantOptions = (product.variants ?? []).map(
    (v: any, index: number) => ({
      id: typeof v?.id === 'number' ? v.id : index + 1,
      size: v.size ? String(v.size) : `Size ${index + 1}`,
      price: typeof v.price === 'number' ? v.price : 0,
    }),
  )

  // Tiny inline “cart product” (no big normalize function)
  const cartProduct: CartProduct = {
    id: product.id,
    productName: product.productName ?? 'Untitled',
    productType: product.category ? String(product.category) : 'N/A',
    roastLevel: product.roastLevel ? String(product.roastLevel) : 'N/A',
    description: product.productDescription ?? 'N/A',
    weight: (product.variants ?? [])
      .map((v) => (v.size ? String(v.size) : null))
      .filter((x): x is string => Boolean(x)),
    price: (product.variants ?? [])
      .map((v) => (typeof v.price === 'number' ? String(v.price) : null))
      .filter((x): x is string => Boolean(x)),
    sellerId: sellerId,
    roasterProfileId: roaster?.id ? Number(roaster.id) : undefined,
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Link
        href="/shop"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> Back to Products
      </Link>

      <div className="rounded-xl border border-border bg-card p-6 sm:p-8 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Images Section */}
          <div className="space-y-4">
            {primaryImage ? (
              <div className="space-y-3">
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-muted border border-border ">
                  <Image
                    src={primaryImage.url}
                    alt={cartProduct.productName}
                    fill
                    priority
                    className="object-cover"
                    sizes="(min-width: 768px) 450px, 100vw"
                  />
                </div>

                {images.length > 1 && (
                  <div className="flex flex-wrap gap-2.5">
                    {images.map((img, index) => (
                      <div
                        key={img.key}
                        className="relative size-16 sm:h-20 sm:w-20 overflow-hidden rounded-lg border border-border bg-muted"
                      >
                        <Image
                          src={img.url}
                          fill
                          alt={`${cartProduct.productName} ${index + 1}`}
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex aspect-square w-full items-center justify-center rounded-xl bg-muted text-sm text-muted-foreground">
                No images available
              </div>
            )}
          </div>

          {/* Product Details & Actions */}
          <div className="flex flex-col space-y-6">
            <div>
              {roasterHref && roaster?.companyName && (
                <Link
                  href={roasterHref}
                  className="inline-block text-sm font-semibold text-cherry underline-offset-4 hover:underline mb-2"
                >
                  Roasted by {roaster.companyName}
                </Link>
              )}
              <h1 className="text-3xl sm:text-4xl text-foreground break-words">
                {cartProduct.productName}
              </h1>
              {product.productDescription && (
                <p className="mt-3 max-w-prose text-base leading-relaxed text-muted-foreground text-pretty">
                  {product.productDescription}
                </p>
              )}
            </div>

            {/* Coffee Attributes Grid */}
            <div className="rounded-xl bg-muted p-4 sm:p-5 border border-border">
              <h2 className="text-xl text-foreground mb-4">
                Coffee Profile
              </h2>
              <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
                <div>
                  <span className="block text-muted-foreground">Roast Level</span>
                  <span className="block text-base font-semibold text-foreground">
                    {product.roastLevel ?? 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="block text-muted-foreground">Process</span>
                  <span className="block text-base font-semibold text-foreground">
                    {product.coffeeProcess ?? 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="block text-muted-foreground">Origin</span>
                  <span className="block text-base font-semibold text-foreground">
                    {product.origin ?? 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="block text-muted-foreground">Region</span>
                  <span className="block text-base font-semibold text-foreground">
                    {product.region ?? 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="block text-muted-foreground">Altitude</span>
                  <span className="block text-base font-semibold text-foreground">
                    {product.altitude ? `${product.altitude} MASL` : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="block text-muted-foreground">Producer</span>
                  <span className="block text-base font-semibold text-foreground">
                    {product.producer ?? 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="block text-muted-foreground">Varietal</span>
                  <span className="block text-base font-semibold text-foreground">
                    {product.varietal ?? 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="block text-muted-foreground">Roast Date</span>
                  <span className="block text-base font-semibold text-foreground">
                    {formatDate(product.roastDate)}
                  </span>
                </div>
              </div>

              {product.tastingNotes && (
                <div className="mt-4 pt-4 border-t border-border text-sm">
                  <span className="block text-muted-foreground">Tasting Notes</span>
                  <span className="block text-base font-semibold text-foreground">
                    {formatList(product.tastingNotes)}
                  </span>
                </div>
              )}
            </div>

            {/* Purchase / Variants Selector */}
            <div className="pt-2 border-t border-border">
              <ProductDetailClient
                product={cartProduct}
                variants={variantOptions}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
