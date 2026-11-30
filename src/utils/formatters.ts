import {Order} from '../types/orderStatus'

export const formatOrderStatus = (status: number) => {
  const map: Record<number, { label: string; color: string }> = {
    1: { label: 'Pending', color: 'bg-warning/15 text-warning border-warning/30' },
    2: { label: 'Paid', color: 'bg-cherry/15 text-cherry border-cherry/30' },
    3: { label: 'Shipped', color: 'bg-success/15 text-success border-success/30' },
    4: { label: 'Cancelled', color: 'bg-destructive/15 text-destructive border-destructive/30' },
    5: { label: 'Delivered', color: 'bg-success/15 text-success border-success/30' },
    6: { label: 'Refunded', color: 'bg-crema/15 text-crema border-crema/30' },
    7: { label: 'Partially Refunded', color: 'bg-crema/15 text-crema border-crema/30' },
  }
  return map[status] ?? { label: 'Unknown', color: 'bg-muted text-muted-foreground border-border' }
}

export function formatAddress(addr?: Order['shippingAddress']) {
  if (!addr) return null
  const line = [addr.line1, addr.line2].filter(Boolean).join(', ')
  const region = [addr.city, addr.state, addr.postalCode, addr.country]
    .filter(Boolean)
    .join(', ')
  return { line, region }
}