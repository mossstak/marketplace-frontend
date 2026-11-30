'use client'

import React, { useState } from 'react'
import axios from 'axios'
import { api } from '@/api/api'
import { saveAuth } from '@/auth/auth'
import { X, Sparkles, Store, Building2, Globe, MapPin, Loader2, ArrowRight } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { focusFirstField } from '@/lib/utils'

type Props = {
  isOpen: boolean
  onClose: () => void
  initialAddress?: {
    addressOne?: string | null
    addressTwo?: string | null
    city?: string | null
    country?: string | null
    postalCode?: string | null
  }
}

export default function BecomeRoasterModal({
  isOpen,
  onClose,
  initialAddress,
}: Props) {
  const [form, setForm] = useState({
    companyName: '',
    websiteUrl: '',
    addressOne: initialAddress?.addressOne || '',
    addressTwo: initialAddress?.addressTwo || '',
    city: initialAddress?.city || '',
    country: initialAddress?.country || 'United Kingdom',
    postalCode: initialAddress?.postalCode || '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [statusStep, setStatusStep] = useState<string | null>(null)

  // Escape is ignored while a submission is in flight so the flow cannot be interrupted midway

  if (!isOpen) return null

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!form.companyName.trim()) {
      setError('Company name is required.')
      return
    }

    if (!form.addressOne.trim() || !form.city.trim() || !form.country.trim() || !form.postalCode.trim()) {
      setError('Please provide complete address details for your roastery.')
      return
    }

    try {
      setLoading(true)
      setStatusStep('Creating your roaster profile…')

      const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'

      const payload = {
        companyName: form.companyName.trim(),
        websiteUrl: form.websiteUrl.trim() || undefined,
        addressOne: form.addressOne.trim(),
        addressTwo: form.addressTwo.trim() || undefined,
        city: form.city.trim(),
        country: form.country.trim(),
        postalCode: form.postalCode.trim(),
        refreshUrl: `${origin}/seller/dashboard/payouts`,
        returnUrl: `${origin}/seller/dashboard/payouts`,
      }

      const res = await api.post('/api/RoasterProfiles/become-roaster', payload)

      // Update auth storage with new Seller role and token
      if (res.data?.token) {
        saveAuth(res.data.token, 'Seller')
      } else {
        localStorage.setItem('role', 'Seller')
      }

      setStatusStep('Redirecting to Stripe Express onboarding…')

      // If onboardingUrl was returned directly from become-roaster
      if (res.data?.onboardingUrl) {
        window.location.href = res.data.onboardingUrl
        return
      }

      // Otherwise, call the Stripe onboarding link endpoint explicitly
      try {
        const linkRes = await api.post<{ onboardingUrl: string }>(
          '/api/StripeConnect/onboarding-link',
          {
            refreshUrl: `${origin}/seller/dashboard/payouts`,
            returnUrl: `${origin}/seller/dashboard/payouts`,
          },
        )
        if (linkRes.data?.onboardingUrl) {
          window.location.href = linkRes.data.onboardingUrl
          return
        }
      } catch (stripeErr) {
        console.warn('Could not generate Stripe onboarding link immediately:', stripeErr)
      }

      // Fallback: navigate to seller dashboard
      window.location.href = '/seller/dashboard'
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data
        if (typeof data === 'string') {
          setError(data)
        } else if (data && typeof data === 'object' && 'message' in data) {
          setError(String(data.message))
        } else {
          setError('Failed to setup roaster profile. Please verify your details.')
        }
      } else {
        setError('An unexpected error occurred.')
      }
      setLoading(false)
      setStatusStep(null)
    }
  }

  return (
    <Dialog.Root open onOpenChange={(open) => !open && !loading && onClose()}>
    <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-in fade-in duration-200">
      <Dialog.Content
        aria-describedby={undefined}
        onOpenAutoFocus={focusFirstField}
        onPointerDownOutside={(e) => e.preventDefault()}
        className="bg-card border border-border rounded-xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border bg-card">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cherry/10 text-cherry border border-cherry/30">
              <Store className="size-5" />
            </div>
            <div>
              <Dialog.Title className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2"
              >
                Become a Roaster <Sparkles className="size-4 text-cherry" />
              </Dialog.Title>
              <p className="text-sm text-muted-foreground">
                Setup your coffee roastery profile and configure Stripe Connect payouts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors disabled:opacity-50"
            aria-label="Close dialog"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
          {error && (
            <div className="p-3.5 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}

          {statusStep && (
            <div className="p-3.5 rounded-xl border border-cherry/30 bg-cherry/10 text-cherry text-sm flex items-center gap-2.5 animate-pulse">
              <Loader2 className="size-4 animate-spin" />
              <span>{statusStep}</span>
            </div>
          )}

          {/* Roastery Details */}
          <div className="space-y-3">
            <p className="text-sm font-bold text-cherry flex items-center gap-1.5">
              <Building2 className="size-3.5" /> Roastery Info
            </p>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Company / Roastery Name *
              </label>
              <input
                name="companyName"
                value={form.companyName}
                onChange={handleChange}
                placeholder="e.g. Origin Roast Co."
                required
                disabled={loading}
                className="w-full rounded-xl border border-border bg-muted px-3.5 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1 flex items-center gap-1">
                <Globe className="size-3" /> Website URL (Optional)
              </label>
              <input
                name="websiteUrl"
                type="url"
                value={form.websiteUrl}
                onChange={handleChange}
                placeholder="https://examplecoffee.com"
                disabled={loading}
                className="w-full rounded-xl border border-border bg-muted px-3.5 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              />
            </div>
          </div>

          {/* Address Details */}
          <div className="space-y-3 pt-2 border-t border-border">
            <p className="text-sm font-bold text-cherry flex items-center gap-1.5">
              <MapPin className="size-3.5" /> Business Address
            </p>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Address Line 1 *
              </label>
              <input
                name="addressOne"
                value={form.addressOne}
                onChange={handleChange}
                placeholder="123 Roastery Way"
                required
                disabled={loading}
                className="w-full rounded-xl border border-border bg-muted px-3.5 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Address Line 2 (Optional)
              </label>
              <input
                name="addressTwo"
                value={form.addressTwo}
                onChange={handleChange}
                placeholder="Unit 4B"
                disabled={loading}
                className="w-full rounded-xl border border-border bg-muted px-3.5 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  City *
                </label>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="London"
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-border bg-muted px-3.5 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Postal Code *
                </label>
                <input
                  name="postalCode"
                  value={form.postalCode}
                  onChange={handleChange}
                  placeholder="EC1A 1BB"
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-border bg-muted px-3.5 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Country *
                </label>
                <input
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  placeholder="United Kingdom"
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-border bg-muted px-3.5 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          <div className="p-3 bg-cherry/10 border border-cherry/30 rounded-xl text-sm text-cherry">
            After registering your roastery, you will be redirected to Stripe&apos;s secure onboarding portal to connect your bank account and receive customer payouts.
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-border text-foreground hover:bg-accent text-sm font-medium transition disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 text-sm shadow-md transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Processing…
                </>
              ) : (
                <>
                  Continue to Stripe Onboarding <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </Dialog.Content>
    </Dialog.Overlay>
    </Dialog.Portal>
    </Dialog.Root>
  )
}
