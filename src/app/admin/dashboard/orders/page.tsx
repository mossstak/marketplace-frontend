'use client'

import { useEffect, useMemo, useState } from 'react'
import { api } from '@/api/api'
import { Dialog } from 'radix-ui'
import { focusFirstField } from '@/lib/utils'
import {
  Package,
  Search,
  Filter,
  RotateCcw,
  ExternalLink,
  AlertTriangle,
  X,
} from 'lucide-react'

type OrderItem = {
  id: number
  productVariantId: number
  productName: string
  size?: string
  quantity: number
  unitPrice: number
  subtotal: number
}

type RefundRecord = {
  id: number
  amount: number
  stripeRefundId?: string
  reason?: string
  initiatedBy: string
  createdAt: string
}

type AdminOrder = {
  subOrderId: number
  parentOrderId: number
  paymentIntentId?: string
  buyerEmail: string
  buyerName: string
  roasterId?: string
  roasterName: string
  roasterStripeAccountId?: string
  totalAmount: number
  subtotal: number
  shippingCost: number
  status: number
  createdAt: string
  shippedAt?: string
  deliveredAt?: string
  carrier?: string
  trackingNumber?: string
  totalRefunded: number
  remainingRefundable: number
  refunds: RefundRecord[]
  items: OrderItem[]
}

const formatOrderStatus = (status: number) => {
  const map: Record<number, { label: string; color: string }> = {
    1: { label: 'Pending', color: 'bg-warning/20 text-warning border-warning/30' },
    2: { label: 'Paid', color: 'bg-cherry/20 text-cherry border-cherry/30' },
    3: { label: 'Shipped', color: 'bg-success/20 text-success border-success/30' },
    4: { label: 'Cancelled', color: 'bg-destructive/20 text-destructive border-destructive/30' },
    5: { label: 'Delivered', color: 'bg-success/20 text-success border-success/30' },
    6: { label: 'Refunded', color: 'bg-crema/20 text-crema border-crema/30' },
    7: { label: 'Partially Refunded', color: 'bg-crema/20 text-crema border-crema/30' },
  }
  return map[status] ?? { label: 'Unknown', color: 'bg-muted text-muted-foreground border-border' }
}

export default function AdminOrdersAndRefundsPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters & Search
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  // Admin Override Modal
  const [overrideModal, setOverrideModal] = useState<{
    order: AdminOrder
    refundType: 'full' | 'partial'
    amount: string
    reason: string
    paymentIntentIdOverride: string
    offlineRefund: boolean
  } | null>(null)
  const [submittingOverride, setSubmittingOverride] = useState(false)
  const [overrideError, setOverrideError] = useState<string | null>(null)

  const fetchOrders = async () => {
    try {
      setLoading(true)
      setError('')
      const res = await api.get<AdminOrder[]>('/api/admin/orders')
      setOrders(res.data ?? [])
    } catch (err: any) {
      setError(err?.response?.data || 'Failed to load marketplace orders.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  // Filter & Search logic
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      // Status filter
      if (selectedStatus === 'PAID' && o.status !== 2) return false
      if (selectedStatus === 'PENDING' && o.status !== 1) return false
      if (selectedStatus === 'SHIPPED' && o.status !== 3) return false
      if (
        selectedStatus === 'REFUNDED' &&
        o.status !== 6 &&
        o.status !== 7 &&
        o.totalRefunded <= 0
      )
        return false

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim()
        const matchesId =
          o.subOrderId.toString().includes(q) ||
          o.parentOrderId.toString().includes(q)
        const matchesBuyer =
          o.buyerEmail?.toLowerCase().includes(q) ||
          o.buyerName?.toLowerCase().includes(q)
        const matchesRoaster = o.roasterName?.toLowerCase().includes(q)
        const matchesItems = o.items?.some((i) =>
          i.productName?.toLowerCase().includes(q),
        )

        if (!matchesId && !matchesBuyer && !matchesRoaster && !matchesItems) {
          return false
        }
      }

      return true
    })
  }, [orders, selectedStatus, searchQuery])

  const handleProcessAdminRefund = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!overrideModal) return

    const maxRefund =
      overrideModal.order.remainingRefundable ?? overrideModal.order.totalAmount
    const refundAmount =
      overrideModal.refundType === 'full'
        ? maxRefund
        : parseFloat(overrideModal.amount)

    if (isNaN(refundAmount) || refundAmount <= 0) {
      setOverrideError('Please enter a valid refund amount.')
      return
    }

    if (refundAmount > maxRefund + 0.005) {
      setOverrideError(`Refund amount cannot exceed £${maxRefund.toFixed(2)}.`)
      return
    }

    if (!overrideModal.reason.trim()) {
      setOverrideError('Please specify an administrative reason for this override.')
      return
    }

    if (!overrideModal.order.paymentIntentId && !overrideModal.paymentIntentIdOverride.trim() && !overrideModal.offlineRefund) {
      setOverrideError('This order has no Stripe PaymentIntent linked. Please either provide a Stripe PaymentIntent ID or check "Process as Offline / Database-Only Refund".')
      return
    }

    setOverrideError(null)
    setSubmittingOverride(true)
    try {
      const res = await api.post(
        `/api/admin/orders/${overrideModal.order.subOrderId}/refund`,
        {
          amount: refundAmount,
          reason: overrideModal.reason.trim(),
          paymentIntentId: overrideModal.paymentIntentIdOverride.trim() || undefined,
          offlineRefund: overrideModal.offlineRefund,
        },
      )

      const result = res.data
      setOrders((prev) =>
        prev.map((o) => {
          if (o.subOrderId === overrideModal.order.subOrderId) {
            const newRefundLog: RefundRecord = {
              id: Date.now(),
              amount: result.refundAmount,
              stripeRefundId: result.stripeRefundId,
              reason: result.reason,
              initiatedBy: result.initiatedBy,
              createdAt: result.createdAt,
            }
            return {
              ...o,
              status: result.status,
              totalRefunded: result.totalRefunded,
              remainingRefundable: result.remainingRefundable,
              refunds: [newRefundLog, ...(o.refunds || [])],
            }
          }
          return o
        }),
      )

      setOverrideModal(null)
      alert(
        `Admin Override: Successfully refunded £${refundAmount.toFixed(2)} on Sub-Order #${overrideModal.order.subOrderId}.`,
      )
    } catch (err: any) {
      setOverrideError(String(err?.response?.data || err?.message || 'Failed to process admin refund.'))
    } finally {
      setSubmittingOverride(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header and Summary stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-3xl sm:text-4xl text-foreground flex items-center gap-2.5">
            <Package className="size-6 text-cherry" /> Marketplace Orders &
            Refunds
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Global order fulfillment and Stripe Connect refund administration.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm bg-muted text-foreground px-3 py-1.5 rounded-lg border border-border">
            Total Sub-Orders: <strong className="text-foreground">{orders.length}</strong>
          </span>
          <button
            type="button"
            onClick={fetchOrders}
            className="text-sm h-10 px-4 bg-muted hover:bg-accent text-foreground border border-border rounded-lg transition"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <Filter className="size-4 text-muted-foreground shrink-0" />
          {[
            { id: 'ALL', label: 'All Orders' },
            { id: 'PENDING', label: 'Pending' },
            { id: 'PAID', label: 'Paid' },
            { id: 'SHIPPED', label: 'Shipped' },
            { id: 'REFUNDED', label: 'Refunded' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedStatus(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition cursor-pointer border ${
                selectedStatus === tab.id
                  ? 'bg-primary text-primary-foreground font-bold border-cherry/30'
                  : 'bg-muted text-foreground border-border hover:bg-accent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80 shrink-0">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ID, email, roaster…"
            className="w-full pl-9 pr-3 py-1.5 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring"
          />
        </div>
      </div>

      {/* Main Table */}
      {loading ? (
        <div className="text-center py-12 bg-card rounded-xl border border-border">
          <p className="text-foreground text-sm">Loading orders & refunds…</p>
        </div>
      ) : error ? (
        <div className="p-4 bg-destructive/10 border border-destructive/50 rounded-xl text-destructive text-sm">
          {error}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-xl border border-border">
          <p className="text-muted-foreground text-sm">No orders match the selected filters.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
          <table className="w-full text-left text-sm text-foreground">
            <thead className="bg-muted text-muted-foreground text-sm border-b border-border">
              <tr>
                <th className="py-3 px-4">Order IDs</th>
                <th className="py-3 px-4">Buyer</th>
                <th className="py-3 px-4">Roaster</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="py-3 px-4 text-center">Fulfillment</th>
                <th className="py-3 px-4 text-center">Refund Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredOrders.map((o) => {
                const statusInfo = formatOrderStatus(o.status)
                const isFullyRefunded =
                  o.status === 6 || o.remainingRefundable <= 0.005
                const isPartiallyRefunded =
                  o.status === 7 || (o.totalRefunded > 0 && !isFullyRefunded)

                return (
                  <tr
                    key={o.subOrderId}
                    className="hover:bg-muted/50 transition"
                  >
                    {/* IDs */}
                    <td className="py-3 px-4 align-top">
                      <div className="font-semibold text-foreground">
                        Sub #{o.subOrderId}
                      </div>
                      <div className="text-muted-foreground text-sm">
                        Checkout #{o.parentOrderId}
                      </div>
                      <div className="text-muted-foreground text-sm mt-0.5">
                        {new Date(o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </td>

                    {/* Buyer */}
                    <td className="py-3 px-4 align-top">
                      <div className="text-foreground font-medium">{o.buyerName}</div>
                      <div className="text-muted-foreground text-sm">{o.buyerEmail}</div>
                    </td>

                    {/* Roaster */}
                    <td className="py-3 px-4 align-top">
                      <div className="text-cherry font-medium">
                        {o.roasterName}
                      </div>
                      {o.roasterStripeAccountId && (
                        <div className="text-muted-foreground text-sm font-mono truncate max-w-[120px]">
                          {o.roasterStripeAccountId}
                        </div>
                      )}
                    </td>

                    {/* Items */}
                    <td className="py-3 px-4 align-top">
                      <div className="space-y-0.5 max-w-[180px]">
                        {o.items.map((i) => (
                          <div key={i.id} className="truncate text-foreground">
                            {i.productName} (x{i.quantity})
                          </div>
                        ))}
                      </div>
                    </td>

                    {/* Total */}
                    <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                      <div className="font-bold text-foreground text-sm tabular-nums">
                        £{Number(o.totalAmount).toFixed(2)}
                      </div>
                      {o.shippingCost > 0 && (
                        <div className="text-muted-foreground text-sm">
                          incl. £{Number(o.shippingCost).toFixed(2)} ship
                        </div>
                      )}
                    </td>

                    {/* Fulfillment Status */}
                    <td className="py-3 px-4 align-top text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${statusInfo.color}`}
                      >
                        {statusInfo.label}
                      </span>
                      {o.carrier && (
                        <div className="text-muted-foreground text-sm mt-1">
                          {o.carrier}
                        </div>
                      )}
                    </td>

                    {/* Refund Status */}
                    <td className="py-3 px-4 align-top text-center">
                      {isFullyRefunded ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-crema/20 text-crema border border-crema/30">
                          Fully Refunded
                        </span>
                      ) : isPartiallyRefunded ? (
                        <div className="space-y-0.5">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-crema/20 text-crema border border-crema/30">
                            Partial: £{Number(o.totalRefunded).toFixed(2)}
                          </span>
                          <div className="text-muted-foreground text-sm">
                            Rem: £{Number(o.remainingRefundable).toFixed(2)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-sm">None</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 align-top text-right">
                      {!isFullyRefunded ? (
                        <button
                          type="button"
                          onClick={() => {
                            setOverrideModal({
                              order: o,
                              refundType: 'full',
                              amount: (
                                o.remainingRefundable ?? o.totalAmount
                              ).toFixed(2),
                              reason: 'Roaster unresponsive',
                              paymentIntentIdOverride: '',
                              offlineRefund: false,
                            })
                          }}
                          className="inline-flex h-9 items-center gap-1 px-3 bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/30 rounded-lg text-sm font-semibold transition cursor-pointer"
                        >
                          <RotateCcw className="size-3" /> Admin Refund Override
                        </button>
                      ) : (
                        <span className="text-muted-foreground text-sm italic">
                          Closed
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Admin Override Refund Modal */}
      {overrideModal && (
        <Dialog.Root open onOpenChange={(open) => {
          if (!open && !submittingOverride) {
            setOverrideModal(null)
            setOverrideError(null)
          }
        }}>
        <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
          <Dialog.Content
            aria-describedby={undefined}
            onOpenAutoFocus={focusFirstField}
            onPointerDownOutside={(e) => e.preventDefault()}
            className="w-full max-w-lg bg-card border border-destructive/40 rounded-xl p-6 shadow-2xl space-y-4 my-8"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <Dialog.Title className="text-xl text-foreground flex items-center gap-2">
                <RotateCcw className="size-5 text-destructive" /> Admin Refund
                Override - Sub-Order #{overrideModal.order.subOrderId}
              </Dialog.Title>
              <button
                type="button"
                onClick={() => {
                  setOverrideModal(null)
                  setOverrideError(null)
                }}
                aria-label="Close"
                className="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>

            <form
              onSubmit={handleProcessAdminRefund}
              className="space-y-4 text-sm"
            >
              {/* Payout & Stripe Details */}
              <div className="bg-muted p-3.5 rounded-xl border border-border space-y-2">
                <span className="font-semibold text-foreground block">
                  Payout & Stripe Details:
                </span>
                <div className="grid grid-cols-2 gap-2 text-foreground">
                  <div>
                    <span className="text-muted-foreground block text-sm">Roaster:</span>
                    <span className="font-medium text-foreground">
                      {overrideModal.order.roasterName}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-sm">Connected Account:</span>
                    <span className="font-mono text-cherry text-sm">
                      {overrideModal.order.roasterStripeAccountId || 'Platform Direct'}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-sm">Buyer Email:</span>
                    <span className="text-foreground">{overrideModal.order.buyerEmail}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-sm">Stripe PaymentIntent:</span>
                    {overrideModal.order.paymentIntentId ? (
                      <a
                        href={`https://dashboard.stripe.com/test/payments/${overrideModal.order.paymentIntentId}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-cherry hover:underline font-mono text-sm"
                      >
                        {overrideModal.order.paymentIntentId.slice(0, 14)}...
                        <ExternalLink className="size-3" />
                      </a>
                    ) : (
                      <span className="text-cherry italic">None recorded</span>
                    )}
                  </div>
                </div>
              </div>

              {/* If no paymentIntent recorded on order, give admin option to provide one or mark as offline */}
              {!overrideModal.order.paymentIntentId && (
                <div className="bg-cherry/10 border border-cherry/30 rounded-xl p-3 space-y-3">
                  <div className="text-cherry text-sm font-semibold flex items-center gap-1.5">
                    <AlertTriangle className="size-4 text-cherry shrink-0" />
                    No Stripe PaymentIntent Linked to this Order
                  </div>
                  <div>
                    <label className="block text-foreground text-sm font-medium mb-1">
                      Stripe PaymentIntent or Charge ID (Optional if issuing Stripe refund):
                    </label>
                    <input
                      type="text"
                      disabled={overrideModal.offlineRefund}
                      value={overrideModal.paymentIntentIdOverride}
                      onChange={(e) =>
                        setOverrideModal({
                          ...overrideModal,
                          paymentIntentIdOverride: e.target.value,
                        })
                      }
                      placeholder="e.g. pi_3UKN3P2Mpu7OcFsC0RGsAqta"
                      className="w-full px-3 py-1.5 bg-muted border border-border rounded-lg text-foreground text-sm font-mono focus:outline-none focus:border-ring disabled:opacity-50"
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-foreground">
                    <input
                      type="checkbox"
                      checked={overrideModal.offlineRefund}
                      onChange={(e) =>
                        setOverrideModal({
                          ...overrideModal,
                          offlineRefund: e.target.checked,
                        })
                      }
                      className="rounded border-border bg-muted text-cherry focus:ring-ring"
                    />
                    <span>Process as Offline / Database-Only Refund (Skip Stripe API call)</span>
                  </label>
                </div>
              )}

              {/* Financial Balance Summary */}
              <div className="grid grid-cols-3 gap-2 bg-card p-3 rounded-xl border border-border text-center">
                <div>
                  <span className="text-muted-foreground text-sm block">Order Total</span>
                  <span className="font-bold text-foreground text-sm tabular-nums">
                    £{Number(overrideModal.order.totalAmount).toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground text-sm block">Already Refunded</span>
                  <span className="font-bold text-crema text-sm">
                    £{Number(overrideModal.order.totalRefunded).toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground text-sm block">Max Available</span>
                  <span className="font-bold text-success text-sm font-mono">
                    £{Number(overrideModal.order.remainingRefundable).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Refund Type Selection */}
              <div>
                <label className="block font-medium text-foreground mb-1.5">
                  Refund Mode
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setOverrideModal({
                        ...overrideModal,
                        refundType: 'full',
                        amount: overrideModal.order.remainingRefundable.toFixed(2),
                      })
                    }
                    className={`py-2 px-3 rounded-lg font-medium border text-center transition cursor-pointer ${
                      overrideModal.refundType === 'full'
                        ? 'bg-destructive border-destructive/30 text-background'
                        : 'bg-muted border-border text-foreground hover:bg-accent'
                    }`}
                  >
                    Full Refund (£
                    {overrideModal.order.remainingRefundable.toFixed(2)})
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setOverrideModal({
                        ...overrideModal,
                        refundType: 'partial',
                        amount: '',
                      })
                    }
                    className={`py-2 px-3 rounded-lg font-medium border text-center transition cursor-pointer ${
                      overrideModal.refundType === 'partial'
                        ? 'bg-destructive border-destructive/30 text-background'
                        : 'bg-muted border-border text-foreground hover:bg-accent'
                    }`}
                  >
                    Partial Amount
                  </button>
                </div>
              </div>

              {/* Partial Amount Input */}
              {overrideModal.refundType === 'partial' && (
                <div>
                  <label className="block font-medium text-foreground mb-1">
                    Custom Refund Amount (£)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max={overrideModal.order.remainingRefundable}
                    value={overrideModal.amount}
                    onChange={(e) =>
                      setOverrideModal({
                        ...overrideModal,
                        amount: e.target.value,
                      })
                    }
                    placeholder="e.g. 15.00"
                    className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-foreground font-mono focus:outline-none focus:border-destructive/30"
                  />
                </div>
              )}

              {/* Reason Text Field */}
              <div>
                <label className="block font-medium text-foreground mb-1">
                  Reason for Admin Override
                </label>
                <input
                  type="text"
                  value={overrideModal.reason}
                  onChange={(e) =>
                    setOverrideModal({
                      ...overrideModal,
                      reason: e.target.value,
                    })
                  }
                  placeholder="e.g. Roaster unresponsive, Dispute resolution, Customer escalation"
                  className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-foreground focus:outline-none focus:border-destructive/30"
                />
              </div>

              {/* Warning Notice */}
              <div className="bg-destructive/10 border border-destructive/20 p-3 rounded-lg text-destructive flex items-start gap-2">
                <AlertTriangle className="size-4 text-destructive shrink-0 mt-0.5" />
                <p>
                  As Administrator, this action immediately instructs Stripe to
                  reverse the connected transfer and return funds to the customer.
                </p>
              </div>

              {/* Action buttons */}
              {overrideError && (
                <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                  {overrideError}
                </p>
              )}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => {
                    setOverrideModal(null)
                    setOverrideError(null)
                  }}
                  className="px-4 py-2 rounded-lg font-medium text-foreground hover:bg-accent transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingOverride}
                  className="px-4 py-2 rounded-lg font-semibold bg-destructive hover:bg-destructive/90 text-background transition disabled:opacity-50 cursor-pointer"
                >
                  {submittingOverride ? 'Processing…' : 'Process Override Refund'}
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Overlay>
        </Dialog.Portal>
        </Dialog.Root>
      )}
    </div>
  )
}
