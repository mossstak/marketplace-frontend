'use client'

import { RotateCcw } from 'lucide-react'
import { RefundLog } from '@/types/orderStatus'

interface OrderRefundBannerProps {
  refunds: RefundLog[]
  totalRefunded?: number
  remainingRefundable?: number
}

export function OrderRefundBanner({
  refunds,
  totalRefunded,
  remainingRefundable,
}: OrderRefundBannerProps) {
  return (
    <div className="text-sm bg-crema/10 border border-crema/20 px-3.5 py-2.5 rounded-xl text-crema space-y-1.5 font-medium">
      <div className="flex items-center justify-between font-semibold">
        <span className="flex items-center gap-1.5">
          <RotateCcw className="size-3.5 text-crema" />
          Total Refunded: £{Number(totalRefunded ?? 0).toFixed(2)}
        </span>
        {remainingRefundable !== undefined && (
          <span className="text-crema font-semibold">
            Remaining Refundable: £{Number(remainingRefundable).toFixed(2)}
          </span>
        )}
      </div>

      <div className="space-y-1 pt-1.5 border-t border-crema/20">
        {refunds.map((rf) => (
          <div
            key={rf.id}
            className="text-foreground text-sm flex justify-between items-center"
          >
            <span>
              {rf.reason || 'Reason not specified'} ({rf.initiatedBy})
            </span>
            <span className="font-mono text-crema font-semibold">
              -£{Number(rf.amount).toFixed(2)}
              <span className="text-muted-foreground font-normal ml-2">
                {new Date(rf.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}