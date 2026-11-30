'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'
import { useCart } from '@/context/CartContext'

export default function CartPage() {
  const { cart, openCart } = useCart()
  const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0)

  useEffect(() => {
    openCart()
  }, [openCart])

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
      <ShoppingCart aria-hidden="true" className="mx-auto size-10 text-muted-foreground" />
      <h1 className="mt-4 text-3xl sm:text-4xl text-foreground">Your cart</h1>
      <p className="mt-2 text-base text-muted-foreground tabular-nums">
        {itemCount === 0
          ? 'Your cart is empty.'
          : `${itemCount} ${itemCount === 1 ? 'item' : 'items'} in your cart.`}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={openCart}
          className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Open cart
        </button>
        <Link
          href="/shop"
          className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-secondary px-5 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-accent"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  )
}
