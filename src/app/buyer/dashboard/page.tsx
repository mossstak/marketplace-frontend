'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardPage from '../../../components/DashboardPage'
import { getRole, isLoggedIn } from '@/auth/auth'
import { api } from '@/api/api'
import { type UserDetails } from '@/types/user'
import Link from 'next/link'
import { Package, ShoppingBag, Store, Sparkles, ArrowRight, Truck } from 'lucide-react'
import BecomeRoasterModal from '@/components/BecomeRoasterModal'
import { ConfirmDialog } from '@/components/ui/alert-dialog'

type OrderItemData = {
  id: number
  productVariantId: number
  productName?: string
  companyName?: string
  size?: string
  quantity: number
  unitPrice: number
  subtotal: number
}

type SubOrderData = {
  id: number
  roasterId?: string
  companyName?: string
  status: string | number
  subtotal: number
  shippingCost?: number
  totalAmount: number
  trackingNumber?: string
  carrier?: string
  shippedAt?: string
  deliveredAt?: string
  items: OrderItemData[]
}

type OrderData = {
  id: number
  totalAmount: number
  subtotalAmount?: number
  status: string | number
  createdAt: string
  paymentIntentId?: string
  packagesCount?: number
  subOrders?: SubOrderData[]
  items?: OrderItemData[]
  legacyItems?: OrderItemData[]
}

const formatOrderStatus = (status: string | number) => {
  if (typeof status === 'string') {
    return { label: status, color: 'bg-cherry/15 text-cherry border-cherry/30' }
  }
  const statuses: Record<number, { label: string; color: string }> = {
    1: { label: 'Pending', color: 'bg-warning/10 text-warning border-warning/30' },
    2: { label: 'Paid', color: 'bg-cherry/15 text-cherry border-cherry/30' },
    3: { label: 'Shipped', color: 'bg-success/15 text-success border-success/30' },
    4: { label: 'Cancelled', color: 'bg-destructive/15 text-destructive border-destructive/30' },
    5: { label: 'Delivered', color: 'bg-success/15 text-success border-success/30' },
    6: { label: 'Refunded', color: 'bg-crema/15 text-crema border-crema/30' },
    7: { label: 'Partially Refunded', color: 'bg-crema/15 text-crema border-crema/30' },
  }
  return statuses[status] ?? { label: 'Unknown', color: 'bg-muted text-muted-foreground border-border' }
}

export default function BuyerDashboard() {
  const router = useRouter()
  const [details, setDetails] = useState<UserDetails | null>(null)
  const [orders, setOrders] = useState<OrderData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showBecomeRoasterModal, setShowBecomeRoasterModal] = useState(false)
  const [pendingCancelId, setPendingCancelId] = useState<number | null>(null)

  const handleCancelOrder = async (orderId: number) => {
    try {
      await api.delete(`/Order/delete/${orderId}`)
      const ordersRes = await api.get<OrderData[]>('/Order/mine')
      setOrders(ordersRes.data ?? [])
    } catch (err: any) {
      alert(err?.response?.data || 'Failed to cancel package.')
    }
  }

  useEffect(() => {
    if (!isLoggedIn()) {
      router.push('/login')
      return
    }

    const loadData = async () => {
      try {
        setLoading(true)
        setError('')

        const [userRes, ordersRes] = await Promise.allSettled([
          api.get<UserDetails>('/User/me'),
          api.get<OrderData[]>('/Order/mine'),
        ])

        if (userRes.status === 'fulfilled') {
          setDetails(userRes.value.data)
        }

        if (ordersRes.status === 'fulfilled') {
          setOrders(ordersRes.value.data ?? [])
        }
      } catch {
        setError('Failed to load dashboard.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [router])

  const isRoaster =
    details?.hasRoasterProfile ||
    details?.roles?.includes('Seller') ||
    getRole() === 'Seller'

  return (
    <DashboardPage
      sidebar={
        <div className="space-y-2">
          <p className="text-sm font-bold text-foreground px-2 py-1">
            Buyer Dashboard
          </p>
          <Link
            href="/buyer/dashboard"
            className="block rounded-lg px-3 py-2 bg-cherry/10 text-cherry font-bold border border-cherry/30 text-sm shadow-xs"
          >
            My Orders
          </Link>
          <Link
            href="/shop"
            className="block rounded-lg px-3 py-2 hover:bg-muted text-muted-foreground hover:text-foreground text-sm transition"
          >
            Explore Shop
          </Link>
          {!isRoaster && (
            <button
              type="button"
              onClick={() => setShowBecomeRoasterModal(true)}
              className="w-full text-left rounded-lg px-3 py-2 bg-cherry/10 hover:bg-cherry/10 text-cherry text-sm font-semibold transition flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="size-3.5" /> Become a Roaster
            </button>
          )}
          <Link
            href="/settings"
            className="block rounded-lg px-3 py-2 hover:bg-muted text-muted-foreground hover:text-foreground text-sm transition"
          >
            Account Settings
          </Link>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-card text-card-foreground border border-border p-6 sm:p-8 rounded-xl shadow-xs">
          <h1 className="text-3xl sm:text-4xl text-foreground">
            Welcome back{details?.firstName ? `, ${details.firstName}` : ''}!
          </h1>
          <p className="text-base text-muted-foreground mt-1">
            Track your artisan coffee orders and view your purchase history.
          </p>
        </div>

        {/* Become a Roaster Banner/Card (for accounts without a roaster profile) */}
        {!isRoaster && (
          <div className="relative overflow-hidden rounded-xl border border-cherry/30 bg-card p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cherry/10 text-cherry border border-cherry/30">
                  <Store className="size-3.5" /> Start Selling
                </div>
                <h2 className="text-xl sm:text-2xl text-foreground">
                  Become a Roaster on Roaster&apos;s Market
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Turn your coffee craft into a business. Set up your roastery
                  storefront, sell signature bags directly to customers, and
                  configure instant payouts with Stripe Express.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowBecomeRoasterModal(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition text-sm cursor-pointer"
                >
                  <Sparkles className="size-4" /> Become a Roaster
                </button>
                <Link
                  href="/become-roaster"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-border bg-card hover:bg-accent text-foreground text-sm font-semibold transition"
                >
                  Learn More <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Orders Section */}
        <div className="bg-card text-card-foreground border border-border p-6 sm:p-8 rounded-xl shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <h2 className="text-xl text-foreground flex items-center gap-2">
              <Package className="size-5 text-cherry" /> My Orders (
              {orders.length})
            </h2>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-cherry hover:underline"
            >
              <ShoppingBag className="size-3.5" /> Order More
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-muted-foreground py-4">Loading your orders…</p>
          ) : error ? (
            <p className="text-sm text-destructive font-medium py-4">{error}</p>
          ) : orders.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground text-sm mb-4">
                You haven&apos;t placed any orders yet.
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center rounded-xl bg-primary hover:bg-primary/90 px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition"
              >
                Browse Shop
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => {
                const parentStatusInfo = formatOrderStatus(order.status)
                const packages: SubOrderData[] =
                  order.subOrders && order.subOrders.length > 0
                    ? order.subOrders
                    : [
                        {
                          id: order.id,
                          roasterId: undefined,
                          companyName:
                            order.items?.[0]?.companyName || 'Artisan Roaster',
                          status: order.status,
                          subtotal: order.subtotalAmount ?? order.totalAmount,
                          totalAmount: order.totalAmount,
                          items: order.items ?? [],
                        },
                      ]

                return (
                  <div
                    key={order.id}
                    className="rounded-xl border border-border bg-card text-card-foreground p-5 sm:p-6 shadow-xs space-y-4"
                  >
                    {/* Checkout Session Container Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-bold text-foreground text-base tabular-nums">
                          Order #{order.id}
                        </span>
                        <span className="text-muted-foreground text-xs">•</span>
                        <span className="text-sm text-muted-foreground">
                          Placed on{' '}
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString(
                                'en-GB',
                                {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                },
                              )
                            : ''}
                        </span>
                        <span className="text-muted-foreground text-xs">•</span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cherry/10 text-cherry border border-cherry/30">
                          <Package className="size-3.5 text-cherry " />
                          {packages.length}{' '}
                          {packages.length === 1 ? 'Package' : 'Packages'}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${parentStatusInfo.color}`}
                        >
                          {parentStatusInfo.label}
                        </span>
                        <span className="font-bold text-foreground text-base tabular-nums">
                          Total: £{Number(order.totalAmount ?? 0).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Sub-Packages Nested Inside Checkout Container */}
                    <div className="space-y-3">
                      {packages.map((pkg, idx) => {
                        const pkgStatusInfo = formatOrderStatus(pkg.status)
                        const isPending =
                          pkg.status === 1 || pkg.status === 'Pending'

                        return (
                          <div
                            key={pkg.id || idx}
                            className="rounded-xl border border-border bg-muted/20 p-4 sm:p-5 space-y-3 transition hover:border-cherry/30"
                          >
                            {/* Roaster / Package Header */}
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                              <div className="flex items-center gap-2">
                                <Store className="size-4 text-cherry shrink-0" />
                                <span className="font-semibold text-foreground text-sm tabular-nums">
                                  {pkg.companyName || 'Artisan Roaster'}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  (Package #{pkg.id})
                                </span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${pkgStatusInfo.color}`}
                                >
                                  {pkgStatusInfo.label}
                                </span>
                                <span className="font-semibold text-foreground text-sm tabular-nums">
                                  £
                                  {Number(
                                    pkg.totalAmount ?? pkg.subtotal ?? 0,
                                  ).toFixed(2)}
                                </span>
                              </div>
                            </div>

                            {/* Tracking Information Banner if Shipped */}
                            {(pkg.trackingNumber || pkg.carrier) && (
                              <div className="flex flex-wrap items-center gap-2 text-sm bg-cherry/10 border border-cherry/30 px-3 py-2 rounded-xl text-cherry ">
                                <Truck className="size-4 text-cherry shrink-0" />
                                <span className="font-medium">
                                  Shipped via {pkg.carrier || 'Standard Carrier'}
                                </span>
                                {pkg.trackingNumber && (
                                  <span className="font-mono bg-cherry/10 px-2 py-0.5 rounded text-foreground font-semibold">
                                    Tracking: {pkg.trackingNumber}
                                  </span>
                                )}
                                {pkg.shippedAt && (
                                  <span className="text-muted-foreground ml-auto">
                                    Shipped on{' '}
                                    {new Date(
                                      pkg.shippedAt,
                                    ).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Items in this specific Roaster Package */}
                            <div className="space-y-1.5">
                              <div className="flex flex-col gap-2 w-full">
                                {(pkg.items ?? []).map((item) => (
                                  <div
                                    key={item.id}
                                    className="flex justify-between items-center text-sm bg-muted/40 px-4 py-2.5 rounded-xl border border-border w-full"
                                  >
                                    <div className="flex flex-col min-w-0 pr-4">
                                      <span className="text-foreground font-medium truncate">
                                        {item.productName ??
                                          `Variant #${item.productVariantId}`}
                                      </span>
                                      <span className="text-muted-foreground text-sm">
                                        {item.size
                                          ? `Size: ${item.size} • `
                                          : ''}
                                        Qty: {item.quantity}
                                      </span>
                                    </div>
                                    <span className="font-semibold text-foreground whitespace-nowrap text-sm tabular-nums text-right min-w-17.5">
                                      £
                                      {Number(
                                        item.subtotal ??
                                          item.unitPrice * item.quantity,
                                      ).toFixed(2)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Cancel Package Action (Only available if this package is Pending) */}
                            {isPending && (
                              <div className="flex justify-end pt-1">
                                <button
                                  type="button"
                                  onClick={() => setPendingCancelId(pkg.id)}
                                  className="text-sm h-10 px-4 bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/30 rounded-lg transition cursor-pointer font-medium"
                                >
                                  Cancel Package
                                </button>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Become a Roaster Modal */}
      <BecomeRoasterModal
        isOpen={showBecomeRoasterModal}
        onClose={() => setShowBecomeRoasterModal(false)}
        initialAddress={details ?? undefined}
      />

      <ConfirmDialog
        open={pendingCancelId !== null}
        onOpenChange={(open) => !open && setPendingCancelId(null)}
        title="Cancel this package?"
        description="Stock will be restored."
        confirmLabel="Cancel Package"
        cancelLabel="Keep Package"
        onConfirm={() => pendingCancelId !== null && handleCancelOrder(pendingCancelId)}
      />
    </DashboardPage>
  )
}
