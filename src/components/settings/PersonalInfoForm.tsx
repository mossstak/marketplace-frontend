'use client'

import React, { useState, useEffect } from 'react'
import axios from 'axios'
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building,
  Store,
  Save,
  RotateCcw,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { api } from '@/api/api'
import type { UserDetails } from '@/types/user'

interface PersonalInfoFormProps {
  initialUser: UserDetails | null
  onUserUpdated?: (updated: UserDetails) => void
}

export default function PersonalInfoForm({
  initialUser,
  onUserUpdated,
}: PersonalInfoFormProps) {
  const [formData, setFormData] = useState({
    firstName: initialUser?.firstName ?? '',
    lastName: initialUser?.lastName ?? '',
    email: initialUser?.email ?? '',
    phoneNumber: initialUser?.phoneNumber ?? '',
    addressOne: initialUser?.addressOne ?? '',
    addressTwo: initialUser?.addressTwo ?? '',
    city: initialUser?.city ?? '',
    country: initialUser?.country ?? '',
    postalCode: initialUser?.postalCode ?? '',
    companyName: initialUser?.companyName ?? '',
  })

  const [saving, setSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Sync if initialUser changes
  useEffect(() => {
    if (initialUser) {
      setFormData({
        firstName: initialUser.firstName ?? '',
        lastName: initialUser.lastName ?? '',
        email: initialUser.email ?? '',
        phoneNumber: initialUser.phoneNumber ?? '',
        addressOne: initialUser.addressOne ?? '',
        addressTwo: initialUser.addressTwo ?? '',
        city: initialUser.city ?? '',
        country: initialUser.country ?? '',
        postalCode: initialUser.postalCode ?? '',
        companyName: initialUser.companyName ?? '',
      })
    }
  }, [initialUser])

  const isSeller = Boolean(
    initialUser?.hasRoasterProfile || initialUser?.roles?.includes('Seller')
  )

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleReset = () => {
    if (initialUser) {
      setFormData({
        firstName: initialUser.firstName ?? '',
        lastName: initialUser.lastName ?? '',
        email: initialUser.email ?? '',
        phoneNumber: initialUser.phoneNumber ?? '',
        addressOne: initialUser.addressOne ?? '',
        addressTwo: initialUser.addressTwo ?? '',
        city: initialUser.city ?? '',
        country: initialUser.country ?? '',
        postalCode: initialUser.postalCode ?? '',
        companyName: initialUser.companyName ?? '',
      })
    }
    setErrorMessage(null)
    setSuccessMessage(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    if (!formData.firstName.trim()) {
      setErrorMessage('First name is required.')
      setSaving(false)
      return
    }

    if (!formData.lastName.trim()) {
      setErrorMessage('Last name is required.')
      setSaving(false)
      return
    }

    if (!formData.email.trim()) {
      setErrorMessage('Email address is required.')
      setSaving(false)
      return
    }

    try {
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phoneNumber: formData.phoneNumber.trim() || null,
        addressOne: formData.addressOne.trim() || null,
        addressTwo: formData.addressTwo.trim() || null,
        city: formData.city.trim() || null,
        country: formData.country.trim() || null,
        postalCode: formData.postalCode.trim() || null,
        company_Name: isSeller ? formData.companyName.trim() || null : null,
      }

      await api.patch('/User/me', payload)

      const updatedUser: UserDetails = {
        ...(initialUser as UserDetails),
        ...formData,
      }

      setSuccessMessage('Your personal information has been updated successfully!')
      onUserUpdated?.(updatedUser)
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const errorData = err.response?.data
        const msg =
          typeof errorData === 'string'
            ? errorData
            : errorData?.message || 'Failed to save changes.'
        setErrorMessage(msg)
      } else if (err instanceof Error) {
        setErrorMessage(err.message)
      } else {
        setErrorMessage('An unexpected error occurred.')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 1. Basic Personal Information */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <User className="size-4 text-cherry " />
          <h3 className="text-base font-bold text-foreground">Basic Information</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-muted-foreground mb-1.5">
              First Name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="e.g. Sarah"
              required
              className="w-full rounded-md border border-input bg-card px-3 h-11 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-muted-foreground mb-1.5">
              Last Name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="e.g. Jenkins"
              required
              className="w-full rounded-md border border-input bg-card px-3 h-11 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-muted-foreground mb-1.5">
              Email Address <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className="w-full rounded-md border border-input bg-card pl-9 pr-3 h-11 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              />
              <Mail className="absolute left-3 top-2.5 size-3.5 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-muted-foreground mb-1.5">
              Phone Number
            </label>
            <div className="relative">
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                placeholder="+44 7123 456789"
                className="w-full rounded-md border border-input bg-card pl-9 pr-3 h-11 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              />
              <Phone className="absolute left-3 top-2.5 size-3.5 text-muted-foreground pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Seller Business Name (Only if Seller / Roaster) */}
        {isSeller && (
          <div className="mt-4 pt-4 border-t border-border">
            <label className="block text-sm font-semibold text-muted-foreground mb-1.5">
              Roaster / Brand Name
            </label>
            <div className="relative">
              <input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                placeholder="e.g. Peak Roast Co."
                className="w-full rounded-md border border-input bg-card pl-9 pr-3 h-11 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              />
              <Store className="absolute left-3 top-2.5 size-3.5 text-cherry pointer-events-none" />
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              This name is shown to customers on coffee listings and roaster directory pages.
            </p>
          </div>
        )}
      </div>

      {/* 2. Address & Delivery Information */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="size-4 text-cherry " />
          <h3 className="text-base font-bold text-foreground">Delivery & Location Address</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-muted-foreground mb-1.5">
              Street Address (Line 1)
            </label>
            <input
              type="text"
              name="addressOne"
              value={formData.addressOne}
              onChange={handleChange}
              placeholder="e.g. 74 High Street"
              className="w-full rounded-md border border-input bg-card px-3 h-11 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-muted-foreground mb-1.5">
              Apartment, Suite, Unit, etc. (Line 2)
            </label>
            <input
              type="text"
              name="addressTwo"
              value={formData.addressTwo}
              onChange={handleChange}
              placeholder="e.g. Flat 3B"
              className="w-full rounded-md border border-input bg-card px-3 h-11 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-muted-foreground mb-1.5">
                City / Town
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="e.g. Bristol"
                className="w-full rounded-md border border-input bg-card px-3 h-11 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-muted-foreground mb-1.5">
                Postal / ZIP Code
              </label>
              <input
                type="text"
                name="postalCode"
                value={formData.postalCode}
                onChange={handleChange}
                placeholder="e.g. BS1 4DJ"
                className="w-full rounded-md border border-input bg-card px-3 h-11 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-muted-foreground mb-1.5">
                Country
              </label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                placeholder="e.g. United Kingdom"
                className="w-full rounded-md border border-input bg-card px-3 h-11 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl bg-success/10 border border-success/30 p-4 text-sm text-success animate-in fade-in">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl bg-destructive/10 border border-destructive/30 p-4 text-sm text-destructive animate-in fade-in">
          <AlertCircle className="size-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Submit Controls */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={handleReset}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-border bg-muted hover:bg-accent text-foreground text-sm font-semibold transition cursor-pointer disabled:opacity-50"
        >
          <RotateCcw className="size-3.5" />
          Reset
        </button>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold shadow-xs transition cursor-pointer disabled:opacity-50"
        >
          {saving ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              Saving Changes…
            </>
          ) : (
            <>
              <Save className="size-3.5" />
              Save Changes
            </>
          )}
        </button>
      </div>
    </form>
  )
}
