'use client'

import { useEffect, useState } from 'react'
import { api } from '@/api/api'
import {
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
} from 'lucide-react'
import { type RoasterForm } from '@/types/roaster'

type AccountStatus = {
  stripeAccountId: string
  detailsSubmitted: boolean
  chargesEnabled: boolean
  payoutsEnabled: boolean
}

export default function SellerDashboardPayoutsPage() {
  const [loading, setLoading] = useState(false)
  const [fetchingStatus, setFetchingStatus] = useState(true)
  const [status, setStatus] = useState<AccountStatus | null>(null)
  const [companyName, setCompanyName] = useState('')
  const [error, setError] = useState<string | null>(null)

  const loadStatus = async () => {
    try {
      setFetchingStatus(true)
      setError(null)
      const res = await api.get<AccountStatus>(
        '/api/StripeConnect/account-status',
      )
      setStatus(res.data)
    } catch {
      // Profile or stripe account not ready yet
    } finally {
      setFetchingStatus(false)
    }
  }

  const roasterName = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await api.get<RoasterForm>('/RoasterProfile/me')
      const data = res.data

      setCompanyName(data.companyName ?? '')
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ||
        (typeof e?.response?.data === 'string' ? e.response.data : '') ||
        e?.message ||
        'Failed to load profile.'

      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStatus()
    roasterName()

  }, [])

  const handleStartOnboarding = async () => {
    try {
      setLoading(true)
      setError(null)
      const origin = window.location.origin

      // Call the backend onboarding endpoint
      const res = await api.post<{ onboardingUrl: string }>(
        '/api/StripeConnect/onboarding-link',
        {
          refreshUrl: `${origin}/seller/dashboard/payouts`,
          returnUrl: `${origin}/seller/dashboard/payouts`,
        },
      )

      // Redirect the user to the Stripe URL
      if (res.data.onboardingUrl) {
        window.location.href = res.data.onboardingUrl
      }
    } catch (err: any) {
      console.error(err)
      const msg =
        err?.response?.data?.message ||
        (typeof err?.response?.data === 'string' ? err.response.data : null) ||
        'Failed to generate onboarding link'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDashboard = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await api.post<{ loginUrl: string }>(
        '/api/StripeConnect/login-link',
      )
      if (res.data.loginUrl) {
        window.location.href = res.data.loginUrl
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        (typeof err?.response?.data === 'string' ? err.response.data : null) ||
        'Failed to open Stripe dashboard'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const isReady = status?.payoutsEnabled && status?.chargesEnabled

  return (
    <div className="max-w-3xl w-full mx-auto space-y-6">
      <div className="bg-card text-card-foreground border border-border rounded-xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
          <div>
            <h1 className="text-3xl sm:text-4xl text-foreground">
              Stripe Connect & Payouts
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Connect your bank account via Stripe Express to receive customer
              payments for your coffee.
            </p>
          </div>
          <button
            onClick={loadStatus}
            disabled={fetchingStatus}
            className="self-start sm:self-center inline-flex items-center gap-1.5 h-10 px-4 rounded-lg border border-border bg-muted hover:bg-muted/80 text-sm font-semibold text-foreground transition cursor-pointer"
          >
            <RefreshCw
              className={`size-3.5 ${fetchingStatus ? 'animate-spin' : ''}`}
            />
            Refresh Status
          </button>
        </div>

        {fetchingStatus ? (
          <p className="text-sm text-muted-foreground py-4">
            Checking Stripe account status…
          </p>
        ) : (
          <div className="space-y-4">
            <div className="bg-muted/30 border border-border p-5 rounded-xl space-y-3 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-muted-foreground">
                  Account Status
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                    isReady
                      ? 'bg-success/15 text-success border-success/30'
                      : 'bg-cherry/10 text-cherry border-cherry/30'
                  }`}
                >
                  {isReady ? (
                    <>
                      <CheckCircle2 className="size-3.5" /> Payouts & Charges
                      Active
                    </>
                  ) : (
                    <>
                      <AlertCircle className="size-3.5" /> Onboarding Incomplete
                    </>
                  )}
                </span>
              </div>

              {status?.stripeAccountId ? (
                <p className="text-sm text-muted-foreground">
                  Connected Account ID has been activated {' '}
                  <span className="font-mono text-foreground font-semibold">
                    {status.stripeAccountId} which belongs to {companyName}
                  </span>
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No Stripe Express account has been initialized yet.
                </p>
              )}
            </div>

            {error && (
              <div className="p-3.5 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-sm font-medium">
                {error}
              </div>
            )}

            <div className="pt-2">
              {isReady ? (
                <button
                  onClick={handleOpenDashboard}
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl transition disabled:opacity-50 cursor-pointer text-sm shadow-xs"
                >
                  <ExternalLink className="size-4" />
                  {loading ? 'Opening…' : 'Open Stripe Express Dashboard'}
                </button>
              ) : (
                <div className="space-y-3">
                  <button
                    onClick={handleStartOnboarding}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl transition disabled:opacity-50 cursor-pointer text-sm shadow-xs"
                  >
                    {loading
                      ? 'Redirecting to Stripe…'
                      : status?.stripeAccountId
                        ? 'Complete Stripe Onboarding'
                        : 'Start Stripe Onboarding'}
                  </button>
                  <p className="text-sm text-muted-foreground">
                    You will be redirected to Stripe&apos;s secure onboarding
                    portal to configure your payout bank details.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
