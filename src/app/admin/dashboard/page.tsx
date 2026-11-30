'use client'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { api } from '@/api/api'
import { getRole, isLoggedIn, type Role } from '@/auth/auth'
import { type UserDetails } from '@/types/user'

export default function AdminDashboardPage() {
  const router = useRouter()
  const [role, setRole] = useState<Role | null>(null)
  const [details, setDetails] = useState<UserDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    if (!isLoggedIn()) {
      router.push('/login')
      return
    }

    const currentRole = getRole()
    setRole(currentRole)

    if (!currentRole) {
      router.push('/login')
      return
    }

    const myDashboard = async () => {
      try {
        setLoading(true)
        setError('')
        const res = await api.get<UserDetails>('/User/me')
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

    myDashboard()
  }, [router])

  if (loading) return <div role="status" className="p-6 text-sm text-muted-foreground">Loading dashboard…</div>
  if (error) return <div className="p-6 text-destructive">{error}</div>
  if (!details) return <div className="p-6 text-foreground">No user data.</div>

  return (
    <div className="bg-card text-card-foreground border border-border w-full p-6 sm:p-8 rounded-xl shadow-xs">
      {/* Shared user info */}
      <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
        <div className="shrink-0">
          <Image
            src="https://placehold.co/300/png"
            width={300}
            height={300}
            alt="Profile Picture"
            className="rounded-xl object-cover max-w-[180px] sm:max-w-[220px] w-full shadow-md border border-border"
          />
        </div>

        <div className="space-y-4 text-center sm:text-left flex-1">
          <div>
            <h1 className="text-3xl sm:text-4xl text-foreground">
              Welcome back, {details.firstName}!
            </h1>
            <p className="text-sm sm:text-base text-foreground mt-1">{details.email}</p>
          </div>

          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-cherry/10 text-cherry border border-cherry/30">
            Role: {role ?? 'Admin'}
          </div>

          {(role === 'Admin' || role === 'Buyer') && (
            <div className="space-y-1.5 text-sm bg-card border border-border p-4 rounded-xl max-w-md">
              <h3 className="font-semibold text-sm text-foreground ">Address Details</h3>
              <p className="text-foreground">{details.addressOne ?? 'N/A'}</p>
              {details.addressTwo && <p className="text-foreground">{details.addressTwo}</p>}
              <p className="text-foreground">
                {details.city ?? ''} {details.postalCode ?? ''}
              </p>
              <p className="text-foreground">{details.country ?? ''}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
