'use client'

import { Truck, X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { focusFirstField } from '@/lib/utils'

export interface ShippingModalState {
  orderId: number
  carrier: string
  trackingNumber: string
}

interface ShippingModalProps {
  modal: ShippingModalState
  submitting: boolean
  onClose: () => void
  onSubmit: (e: React.FormEvent) => void
  onChange: (updated: ShippingModalState) => void
}

export function ShippingModal({
  modal,
  submitting,
  onClose,
  onSubmit,
  onChange,
}: ShippingModalProps) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
    <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <Dialog.Content
        aria-describedby={undefined}
        onOpenAutoFocus={focusFirstField}
        onPointerDownOutside={(e) => e.preventDefault()}
        className="w-full max-w-md bg-card text-card-foreground border border-border rounded-xl p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <Dialog.Title className="text-xl text-foreground flex items-center gap-2">
            <Truck className="size-5 text-success" /> Mark Package #{modal.orderId} as Shipped
          </Dialog.Title>
          <button type="button" onClick={onClose} aria-label="Close" className="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 text-sm">
          <div>
            <label htmlFor="shipping-carrier" className="block text-sm font-semibold text-foreground mb-1">
              Shipping Carrier
            </label>
            <input
              id="shipping-carrier"
              required
              maxLength={60}
              type="text"
              value={modal.carrier}
              onChange={(e) => onChange({ ...modal, carrier: e.target.value })}
              placeholder="e.g. Royal Mail, DPD, Evri, DHL"
              className="w-full h-11 px-3 bg-card border border-input rounded-md text-foreground text-base sm:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
            />
          </div>

          <div>
            <label htmlFor="shipping-tracking" className="block text-sm font-semibold text-foreground mb-1">
              Tracking Number (Optional)
            </label>
            <input
              id="shipping-tracking"
              maxLength={60}
              type="text"
              value={modal.trackingNumber}
              onChange={(e) => onChange({ ...modal, trackingNumber: e.target.value })}
              placeholder="e.g. GB123456789"
              className="w-full h-11 px-3 bg-card border border-input rounded-md text-foreground text-base sm:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring font-mono transition"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-semibold border border-border bg-muted hover:bg-muted/80 text-foreground transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-success hover:bg-success/90 text-background transition disabled:opacity-50"
            >
              {submitting ? 'Updating…' : 'Confirm Shipment'}
            </button>
          </div>
        </form>
      </Dialog.Content>
    </Dialog.Overlay>
    </Dialog.Portal>
    </Dialog.Root>
  )
}