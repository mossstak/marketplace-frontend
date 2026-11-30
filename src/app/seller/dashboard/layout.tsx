'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import DashboardPage from '../../../components/DashboardPage'
import { getRole, isLoggedIn } from '@/auth/auth'
import { roleRedirect } from '@/auth/roleredirect'
import { SellerProfileGate } from '@/components/SellerProfileGate'
import { api } from '@/api/api'
import { type RoasterDetails } from '@/types/roaster'
import { AlertCircle } from 'lucide-react'

export default function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [profileStatus, setProfileStatus] = useState<string | number | null>(
    null,
  )
  const authSnapshot = useMemo(() => {
    const loggedIn = isLoggedIn()
    return {
      loggedIn,
      role: loggedIn ? getRole() : null,
    }
  }, [])
  const isSeller = authSnapshot.loggedIn && authSnapshot.role === 'Seller'

  useEffect(() => {
    if (!authSnapshot.loggedIn) {
      router.push('/login')
      return
    }

    if (!authSnapshot.role) {
      router.push('/login')
      return
    }

    if (authSnapshot.role !== 'Seller') {
      router.push(roleRedirect(authSnapshot.role))
      return
    }
  }, [router, authSnapshot])

  useEffect(() => {
    if (!isSeller) return
    api
      .get<RoasterDetails>('/RoasterProfile/me')
      .then((res) => {
        if (res.data?.approvalStatus !== undefined) {
          setProfileStatus(res.data.approvalStatus)
        }
      })
      .catch(() => {})
  }, [isSeller, pathname])

  const isPending =
    profileStatus === 'Pending' ||
    profileStatus === 0 ||
    profileStatus === 'pending'

  if (!isSeller) return <div role="status" className="p-6 text-sm text-muted-foreground">Loading dashboard…</div>

  return (
    <div>
      <SellerProfileGate mode="redirect" />

      <DashboardPage
        sidebar={
          <div className="space-y-1.5">
            <Link
              href="/seller/dashboard"
              className={`block rounded-lg px-3 py-2 text-sm transition ${
                pathname === '/seller/dashboard'
                  ? 'bg-cherry/10 text-cherry font-bold border border-cherry/30 shadow-xs'
                  : 'hover:bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              Dashboard Overview
            </Link>
            <Link
              href="/seller/dashboard/create-products"
              className={`block rounded-lg px-3 py-2 text-sm transition ${
                pathname === '/seller/dashboard/create-products'
                  ? 'bg-cherry/10 text-cherry font-bold border border-cherry/30 shadow-xs'
                  : 'hover:bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              Create Products
            </Link>
            <Link
              href="/seller/dashboard/view-products"
              className={`block rounded-lg px-3 py-2 text-sm transition ${
                pathname === '/seller/dashboard/view-products'
                  ? 'bg-cherry/10 text-cherry font-bold border border-cherry/30 shadow-xs'
                  : 'hover:bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              View Products
            </Link>

            <Link
              href="/seller/dashboard/order"
              className={`block rounded-lg px-3 py-2 text-sm transition ${
                pathname === '/seller/dashboard/order'
                  ? 'bg-cherry/10 text-cherry font-bold border border-cherry/30 shadow-xs'
                  : 'hover:bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              Check Orders
            </Link>

            <Link
              href="/seller/dashboard/profile"
              className={`block rounded-lg px-3 py-2 text-sm transition ${
                pathname === '/seller/dashboard/profile'
                  ? 'bg-cherry/10 text-cherry font-bold border border-cherry/30 shadow-xs'
                  : 'hover:bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              Edit Profile
            </Link>

            <Link
              href="/seller/dashboard/payouts"
              className={`block rounded-lg px-3 py-2 text-sm transition ${
                pathname === '/seller/dashboard/payouts'
                  ? 'bg-cherry/10 text-cherry font-bold border border-cherry/30 shadow-xs'
                  : 'hover:bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              Payouts & Stripe
            </Link>
          </div>
        }
      >
        {isPending && (
          <div className="mb-6 flex items-start sm:items-center gap-3 p-4 rounded-xl border border-cherry/30 bg-cherry/10 text-cherry text-sm animate-in fade-in-50 duration-200">
            <AlertCircle className="size-5 shrink-0 text-cherry mt-0.5 sm:mt-0" />
            <div className="flex-1">
              <p className="font-semibold text-cherry">
                Your roaster profile is pending admin approval.
              </p>
              <p className="text-sm text-cherry mt-0.5">
                Your storefront and listings remain private until reviewed and
                approved by an administrator.
              </p>
            </div>
          </div>
        )}
        {children}
      </DashboardPage>
    </div>
  )
}
