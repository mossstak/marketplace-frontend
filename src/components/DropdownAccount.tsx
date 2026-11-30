'use client'
import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Coffee, ShoppingCart } from 'lucide-react'
import { api } from '../api/api'
import { getRole } from '../auth/auth'
import { useRouter, usePathname } from 'next/navigation'

type DropdownAccountProps = {
  logout: () => void
}

type MyDetails = {
  id: string
  firstName: string
  lastName: string
  profileImageUrl?: string | null
}

const DropdownAccount = ({ logout }: DropdownAccountProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [details, setDetails] = useState<MyDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [, setError] = useState<string>('')
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const role = getRole()
  const dashboardHref =
    role === 'Admin'
      ? '/admin/dashboard'
      : role === 'Seller'
        ? '/seller/dashboard'
        : role === 'Buyer'
          ? '/buyer/dashboard'
          : '/login'

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (!wrapperRef.current) return
      if (!wrapperRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const userName = async () => {
      try {
        setLoading(true)
        setError('')
        const res = await api.get<MyDetails>('/User/me')
        setDetails(res.data)
      } catch (e: any) {
        const msg =
          e?.response?.data?.message ||
          (typeof e?.response?.data === 'string' ? e.response.data : '') ||
          e?.message ||
          'Failed to load profile.'

        setError(msg)

        // If token is invalid/expired, kick back to login
        if (e?.response?.status === 401) router.push('/login')
      } finally {
        setLoading(false)
      }
    }

    userName()
  }, [router])

  if (loading) {
    return (
      <div className="flex items-center gap-2 rounded-full p-2 animate-pulse">
        <div className="size-8 rounded-full bg-muted" />
        <span className="hidden sm:block text-sm opacity-70">Loading…</span>
      </div>
    )
  }
  // If the profile fails to load, keep the menu (and Log out) reachable with a generic label
  const displayName = details
    ? `${details.firstName ?? ''} ${details.lastName ?? ''}`.trim() || 'Account'
    : 'Account'

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${displayName}`}
        className="flex items-center gap-2 rounded-full p-1.5 hover:bg-accent transition"
      >
        {details?.profileImageUrl ? (
          <Image
            src={details.profileImageUrl}
            width={34}
            height={34}
            className="rounded-full object-cover size-8 ring-2 ring-ring"
            alt=""
          />
        ) : (
          <div className="size-8 rounded-full bg-cherry text-background flex items-center justify-center font-bold text-xs shadow-xs ring-1 ring-white/20">
            {details?.firstName?.[0]?.toUpperCase() || 'U'}
            {details?.lastName?.[0]?.toUpperCase() || ''}
          </div>
        )}
        <p className="hidden sm:block max-w-40 truncate text-sm font-medium">
          {displayName}
        </p>
        <ChevronDown
          className={`size-3.5 opacity-70 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-48 rounded-xl border border-border bg-popover text-popover-foreground p-1.5 shadow-lg space-y-0.5"
        >
          {role === 'Seller' && (
            <Link
              href={
                pathname.startsWith('/seller') ||
                pathname.startsWith('/roaster/dashboard')
                  ? '/buyer/dashboard'
                  : '/roaster/dashboard'
              }
              role="menuitem"
              className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold bg-cherry/10 text-cherry hover:bg-cherry/15 mb-1 transition"
              onClick={() => setOpen(false)}
            >
              {pathname.startsWith('/seller') ||
              pathname.startsWith('/roaster/dashboard') ? (
                <span className="inline-flex items-center gap-2">
                  <ShoppingCart aria-hidden="true" className="size-4" /> Buyer Dashboard
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <Coffee aria-hidden="true" className="size-4" /> Roaster Dashboard
                </span>
              )}
            </Link>
          )}

          {role === 'Admin' && (
            <Link
              href="/admin/blog"
              role="menuitem"
              className="block rounded-lg px-3 py-2 hover:bg-muted text-foreground transition text-sm font-medium"
              onClick={() => setOpen(false)}
            >
              Blog Setting
            </Link>
          )}

          <Link
            href={dashboardHref}
            role="menuitem"
            className="block rounded-lg px-3 py-2 hover:bg-muted text-foreground transition text-sm font-medium"
            onClick={() => setOpen(false)}
          >
            Dashboard
          </Link>

          <Link
            href="/settings"
            role="menuitem"
            className="block rounded-lg px-3 py-2 hover:bg-muted text-foreground transition text-sm font-medium"
            onClick={() => setOpen(false)}
          >
            Settings
          </Link>

          <button
            type="button"
            role="menuitem"
            className="block w-full rounded-lg px-3 py-2 text-left hover:bg-muted text-destructive hover:text-destructive transition text-sm font-medium cursor-pointer"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      )}
    </div>
  )
}

export default DropdownAccount
