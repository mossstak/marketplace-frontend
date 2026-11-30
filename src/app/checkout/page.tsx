'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import { api } from '@/api/api'
import { getUserId, isLoggedIn } from '@/auth/auth'
import StripeCheckoutWrapper from '@/components/StripeCheckoutForm'

export default function CheckoutPage() {
  const router = useRouter()
  const { cart, clearCart } = useCart()
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Orders can only be placed by a signed-in buyer, so payment is gated behind login
  const [needsLogin, setNeedsLogin] = useState(false)

  // ADDED: State to hold the address from the Stripe Address Element
  const [shippingAddress, setShippingAddress] = useState<any>(null)

  const totalPrice = cart.reduce(
    (sum, item) => sum + (item.variant?.price ?? 0) * item.quantity,
    0,
  )

  // Identifies what the payment intent is for. Equal carts produce equal signatures even when
  // `cart` is a new array, so a re-render or Strict Mode's double effect run doesn't create a second intent.
  const cartSignature = useMemo(
    () =>
      cart
        .map(
          (i) =>
            `${i.variant?.variantId}:${i.quantity}:${i.variant?.price ?? 0}`,
        )
        .sort()
        .join('|'),
    [cart],
  )

  // Signature the current payment intent was created for. A ref survives Strict Mode's simulated remount.
  const initializedSignatureRef = useRef<string | null>(null)

  useEffect(() => {
    if (cart.length === 0) {
      initializedSignatureRef.current = null
      return
    }
    if (initializedSignatureRef.current === cartSignature) return
    if (!isLoggedIn()) {
      setNeedsLogin(true)
      return
    }
    initializedSignatureRef.current = cartSignature

    const initPaymentIntent = async () => {
      // True once the cart has changed since this request started; a newer request owns the state then
      let stale = false
      try {
        setLoading(true)
        setError(null)

        if (totalPrice < 0.3) {
          setError('Minimum order amount for checkout is £0.30.')
          setLoading(false)
          return
        }

        const currentUserId = getUserId()
        const hasOwnProduct = cart.some(
          (item) =>
            item.sellerId && currentUserId && item.sellerId === currentUserId,
        )
        if (hasOwnProduct) {
          setError(
            'Your cart contains items from your own roaster store. Sellers cannot purchase their own products. Please remove them to proceed.',
          )
          setLoading(false)
          return
        }


        // Each payment goes to a single roaster, so a mixed cart must be split before paying
        const roasterKeys = new Set(
          cart.map((i) => i.sellerId ?? String(i.roasterProfileId ?? '')),
        )
        if (roasterKeys.size > 1) {
          const names = Array.from(
            new Set(cart.map((i) => i.roasterName).filter(Boolean)),
          )
          setError(
            `Your cart has coffee from ${names.length > 1 ? names.join(' and ') : 'more than one roaster'}. Each roaster is paid separately, so please check out one roaster at a time: remove the other roaster's items from your cart, pay, then add them back.`,
          )
          setLoading(false)
          return
        }

        const roasterProfileId =
          cart.find(
            (i) =>
              typeof i.roasterProfileId === 'number' && i.roasterProfileId > 0,
          )?.roasterProfileId ?? cart[0]?.roasterProfileId

        if (!roasterProfileId) {
          setError(
            'Unable to identify the roaster for this order. Please return to the shop and add the item again.',
          )
          setLoading(false)
          return
        }

        let customerEmail: string | undefined = undefined
        try {
          const userRes = await api.get('/User/me')
          if (userRes.data?.email) {
            customerEmail = userRes.data.email
          }
        } catch {
          // Guest or unauthenticated
        }

        // The server prices the cart from the database and always charges GBP, so no amount or currency is sent
        const res = await api.post('/api/StripeConnect/create-payment-intent', {
          roasterProfileId,
          customerEmail: customerEmail || undefined,
          items: cart.map((i) => ({
            variantId: i.variant.variantId,
            quantity: i.quantity,
          })),
        })

        // Ignore a response for a cart that has changed since this request started
        if (initializedSignatureRef.current !== cartSignature) {
          stale = true
          return
        }

        if (res.data?.clientSecret) {
          setClientSecret(res.data.clientSecret)
        }
      } catch (err: any) {
        if (initializedSignatureRef.current !== cartSignature) {
          stale = true
          return
        }
        // Allow a retry for the same cart after a failure
        initializedSignatureRef.current = null
        const backendError =
          err.response?.data?.message ||
          err.response?.data?.title ||
          (typeof err.response?.data === 'string' ? err.response.data : null) ||
          err.message ||
          'Failed to initialize payment.'
        console.error('Payment intent error:', err.response?.data || err)
        setError(backendError)
      } finally {
        if (!stale) setLoading(false)
      }
    }

    initPaymentIntent()
  }, [cart, cartSignature, totalPrice])

  const handlePaymentSuccess = async (paymentIntentId?: string) => {
    try {
      const resolvedPaymentIntentId =
        paymentIntentId ||
        (clientSecret ? clientSecret.split('_secret_')[0] : null)

      // Pass the paymentIntentId and shipping address alongside the items
      await api.post('/Order/place', {
        items: cart.map((i) => ({
          variantId: i.variant.variantId,
          quantity: i.quantity,
        })),
        paymentIntentId: resolvedPaymentIntentId,
        shippingAddressLine1: shippingAddress?.line1 || '',
        shippingAddressLine2: shippingAddress?.line2 || null,
        shippingCity: shippingAddress?.city || '',
        shippingStateOrProvince: shippingAddress?.state || null,
        postalCode: shippingAddress?.postal_code || '',
        shippingCountry: shippingAddress?.country || 'GB',
      })

      clearCart()
      router.push('/buyer/dashboard')
    } catch (err: any) {
      // The backend's message says whether the payment was refunded automatically
      setError(
        (typeof err.response?.data === 'string' && err.response.data) ||
          'Payment was received, but we encountered an issue creating your order record.',
      )
    }
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 text-center">
        <h1 className="text-3xl sm:text-4xl text-foreground">Your cart is empty</h1>
        <p className="text-muted-foreground mt-2 text-base">
          Add items before checking out.
        </p>
        <Link
          href="/shop"
          className="mt-8 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-primary/90"
        >
          Browse coffees
        </Link>
      </div>
    )
  }

  if (needsLogin) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 text-center">
        <h1 className="text-3xl sm:text-4xl text-foreground">Log in to check out</h1>
        <p className="text-muted-foreground mt-2 text-base text-pretty">
          Your cart is saved. Log in or create a buyer account so we can attach
          your order and send you shipping updates.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/login?next=/checkout"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-secondary px-5 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-accent"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-secondary px-5 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-accent"
          >
            Create account
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl sm:text-4xl text-foreground mb-8">Complete Checkout</h1>

      {/* Order Summary Box */}
      <div className="p-4 sm:p-5 rounded-xl border border-border bg-card mb-6 space-y-4">
        <div className="flex justify-between items-center border-b border-border pb-3">
          <h2 className="text-xl text-foreground">
            Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)}{' '}
            {cart.reduce((s, i) => s + i.quantity, 0) === 1 ? 'item' : 'items'})
          </h2>
          <span className="text-lg font-bold tabular-nums text-cherry">
            £{totalPrice.toFixed(2)}
          </span>
        </div>

        <div className="divide-y divide-border space-y-3">
          {cart.map((item) => (
            <div
              key={item.variant.variantId}
              className="flex justify-between items-start pt-3 first:pt-0 text-sm"
            >
              <div className="flex flex-col pr-4 min-w-0">
                <span className="font-medium text-foreground truncate">
                  {item.productName}
                </span>

                <div className="flex flex-wrap items-center gap-x-2 mt-0.5 text-sm text-muted-foreground">
                  {item.roasterName && (
                    <span className="font-medium text-cherry ">
                      {item.roasterName}
                    </span>
                  )}
                  {item.roasterName && <span>•</span>}
                  {item.variant.size && <span>{item.variant.size}</span>}
                  {item.variant.size && <span>•</span>}
                  <span>Qty: {item.quantity}</span>
                </div>
              </div>

              <span className="font-semibold tabular-nums text-foreground whitespace-nowrap text-right">
                £{((item.variant?.price ?? 0) * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-4 text-sm text-destructive bg-destructive/10 border border-destructive/30 p-3 rounded-lg" role="alert">
          {error}
        </div>
      )}

      {loading && (
        <p className="text-sm text-muted-foreground">Preparing payment form…</p>
      )}

      {clientSecret && (
        <div className="p-6 rounded-xl border border-border bg-card shadow-xs">
          <StripeCheckoutWrapper
            clientSecret={clientSecret}
            onSuccess={handlePaymentSuccess}
            // ADDED: Capture the address as the user types it in the Stripe Element
            onAddressChange={(eventValue) =>
              setShippingAddress(eventValue.address)
            }
          />
        </div>
      )}
    </div>
  )
}
