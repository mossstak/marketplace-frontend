'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { LucideShoppingCart, Minus, Plus, Trash2, X } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { Dialog } from 'radix-ui'
import { ConfirmDialog } from '@/components/ui/alert-dialog'

const Cart: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, isCartOpen, closeCart } = useCart()

  const [confirmClear, setConfirmClear] = useState(false)

  const totalPrice = cart.reduce(
    (sum, item) => sum + (item.variant?.price ?? 0) * item.quantity,
    0,
  )

  return (
    <Dialog.Root open={isCartOpen} onOpenChange={(open) => !open && closeCart()}>
      <Dialog.Portal>
      {/* Dimmed Backdrop */}
      <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 duration-200 ease-out" />

      {/* Slide-over Drawer Panel */}
      <Dialog.Content
        aria-describedby={undefined}
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-card shadow-2xl border-l border-border pb-[env(safe-area-inset-bottom)] outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right duration-200 ease-out"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-border p-4">
          <div className="flex items-center gap-2">
            <LucideShoppingCart aria-hidden="true" className="size-5" />
            <Dialog.Title className="text-xl">Shopping Cart</Dialog.Title>
            <span className="text-sm text-muted-foreground font-medium tabular-nums">
              ({cart.reduce((sum, i) => sum + i.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
            aria-label="Close cart"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Drawer Body */}
        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <LucideShoppingCart aria-hidden="true" className="size-12 text-muted-foreground mb-3" />
            <h3 className="text-xl mb-1">Your cart is empty</h3>
            <p className="text-sm text-muted-foreground mb-6 text-pretty">
              Looks like you haven&apos;t added any coffees to your cart yet.
            </p>
            <Link
              href="/shop"
              onClick={closeCart}
              className="inline-flex items-center justify-center h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Explore Shop
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto divide-y divide-border px-4">
              {cart.map((item) => {
                const variantKey = item.variant?.variantId ?? item.productId
                const price = item.variant?.price ?? 0

                return (
                  <li
                    key={variantKey}
                    className="py-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {item.productName}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-0.5">
                        {item.variant?.size && (
                          <span>Size: {item.variant.size}</span>
                        )}
                        <span className="font-semibold text-foreground">
                          £{(price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Quantity Stepper & Delete */}
                    <div className="flex items-center gap-2">
                      <div className="flex items-center rounded-lg border border-border bg-muted p-0.5">
                        <button
                          type="button"
                          className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                          onClick={() => {
                            if (item.quantity > 1) {
                              updateQuantity(variantKey, item.quantity - 1)
                            } else {
                              removeFromCart(variantKey)
                            }
                          }}
                          aria-label="Decrease quantity"
                        >
                          <Minus className="size-3.5" />
                        </button>

                        <span className="w-7 text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                          onClick={() => updateQuantity(variantKey, item.quantity + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        className="inline-flex size-9 items-center justify-center text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                        onClick={() => removeFromCart(variantKey)}
                        aria-label="Remove item"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>

            {/* Drawer Footer */}
            <div className="border-t border-border p-4 space-y-4">
              <div className="flex justify-between items-center text-base font-bold">
                <span>Total</span>
                <span className="tabular-nums text-cherry">£{totalPrice.toFixed(2)}</span>
              </div>

              <div className="flex items-center justify-around gap-2">
                <button
                  type="button"
                  className="inline-flex h-11 items-center justify-center px-4 text-sm font-semibold text-muted-foreground hover:text-destructive rounded-lg transition-colors"
                  onClick={() => setConfirmClear(true)}
                >
                  Clear Cart
                </button>

                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="inline-flex h-11 items-center justify-center px-4 text-sm font-semibold text-muted-foreground hover:text-destructive rounded-lg transition-colors"
                >
                  Checkout
                </Link>
              </div>
            </div>
          </>
        )}
      </Dialog.Content>
      </Dialog.Portal>
      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Remove all items from your cart?"
        confirmLabel="Clear Cart"
        onConfirm={clearCart}
      />
    </Dialog.Root>
  )
}

export default Cart