'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Coffee } from 'lucide-react'
import { useCart, type CartProduct } from '@/context/CartContext'
import { CustomSelect } from '@/components/CustomSelect'
import { getUserId } from '@/auth/auth'

type ProductDetailClientProps = {
  product: CartProduct
  variants?: {
    id?: number
    size: string
    price?: number
  }[]
}

export default function ProductDetailClient({
  product,
  variants = [],
}: ProductDetailClientProps) {
  const MAX_QUANTITY = 99
  const [quantity, setQuantity] = useState<number | ''>(1)
  const { addToCart } = useCart()
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isOwner, setIsOwner] = useState(false)

  useEffect(() => {
    const currentUserId = getUserId()
    if (
      currentUserId &&
      product.sellerId &&
      currentUserId === product.sellerId
    ) {
      setIsOwner(true)
    }
  }, [product.sellerId])

  const selectedVariant = useMemo(
    () => (variants.length > 0 ? variants[selectedIndex] : undefined),
    [selectedIndex, variants],
  )

  if (isOwner) {
    return (
      <div className="mt-4 rounded-xl border border-cherry/30 bg-cherry/10 p-4 space-y-3">
        <div className="flex items-center gap-2 text-cherry font-semibold text-sm">
          <Coffee aria-hidden="true" className="size-4" />
          <span>You are the seller of this product</span>
        </div>
        <p className="text-sm text-foreground">
          You cannot purchase your own listing. You can manage inventory,
          pricing, and details in your seller dashboard.
        </p>
        <Link
          href={`/seller/dashboard/edit-products/${product.id}`}
          className="inline-flex items-center justify-center h-11 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-5 text-sm transition-colors"
        >
          Edit Product in Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="mt-4 space-y-3">
      {variants.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="variant" className="text-sm font-semibold">
            Size:
          </label>

          <CustomSelect
            id="variant"
            value={selectedIndex}
            onChange={(val) => setSelectedIndex(val)}
            options={variants.map((variant, index) => ({
              value: index,
              label: variant.size,
            }))}
          />

          <div className="text-sm font-semibold text-muted-foreground" aria-live="polite">
            Price:{' '}
            <span className="text-2xl font-bold tabular-nums text-cherry align-middle">
              {selectedVariant?.price !== undefined
                ? `£${Number(selectedVariant.price).toFixed(2)}`
                : 'N/A'}
            </span>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <div className="flex h-11 items-center gap-2 rounded-lg border border-input bg-card pl-3.5 pr-1 text-sm font-medium text-foreground transition-colors hover:border-foreground/40 focus-within:ring-2 focus-within:ring-ring">
          <label htmlFor="quantity" className="text-sm font-medium">
            Quantity:
          </label>
          <input
            id="quantity"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_QUANTITY}
            step={1}
            value={quantity}
            onChange={(e) => {
              const raw = e.target.value
              if (raw === '') return setQuantity('')
              const next = Math.trunc(Number(raw))
              if (!Number.isFinite(next)) return
              setQuantity(Math.min(MAX_QUANTITY, Math.max(1, next)))
            }}
            onBlur={() => {
              if (quantity === '') setQuantity(1)
            }}
            className="w-16 text-right border-none bg-transparent px-2 text-base font-semibold tabular-nums focus:outline-none"
          />
        </div>
        <button
          className="flex-1 sm:flex-initial h-11 px-6 bg-primary hover:bg-primary/90 active:bg-primary/80 text-primary-foreground font-semibold rounded-lg transition text-base cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!selectedVariant || quantity === ''}
          onClick={() => {
            if (!selectedVariant) return

            addToCart(
              {
                productId: Number(product.id),
                productName: String(product.productName),
                sellerId: product.sellerId,
                roasterProfileId: product.roasterProfileId,
                variant: {
                  variantId: selectedVariant.id ?? 0,
                  size: selectedVariant.size,
                  price: selectedVariant.price ?? 0,
                },
              },
              quantity || 1,
            )
          }}
        >
          Add to Cart
        </button>
      </div>
    </div>
  )
}
