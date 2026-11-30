"use client"

import React, { useState } from 'react'
import Link from 'next/link'
import { api } from '../../api/api'

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setMessage('')

    try {
      // Calls POST /User/forgot-password
      const res = await api.post('/User/forgot-password', { email })
      setStatus('success')
      setMessage(
        res.data?.message ||
          'If an account exists for this email, a reset link has been dispatched.'
      )
    } catch (err: any) {
      setStatus('error')
      setMessage(
        err.response?.data?.message ||
          err.response?.data ||
          'Failed to send reset link. Please check the email address and try again.'
      )
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8 sm:px-6 sm:py-16">
      <div className="bg-card shadow-xs rounded-xl border border-border p-6 sm:p-10">
        <header className="mb-6 sm:mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl text-foreground">
            Forgot Password
          </h1>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">
            Enter your email address and we will send you a link to reset your password.
          </p>
        </header>

        {status === 'success' ? (
          <div className="space-y-6 text-center">
            <div className="p-4 rounded-xl bg-success/10 border border-success/30 text-success text-sm">
              {message}
            </div>
            <p className="text-xs text-muted-foreground">
              Check your inbox (or backend terminal logs during testing) for the reset URL.
            </p>
            <Link
              href="/login"
              className="inline-block font-semibold text-sm text-cherry hover:underline"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            className="space-y-5 text-foreground"
          >
            {status === 'error' && (
              <div className="text-destructive text-sm bg-destructive/10 border border-destructive/30 p-3 rounded-lg">
                {message}
              </div>
            )}

            <div className="flex flex-col space-y-1.5">
              <label className="font-semibold text-sm">Email Address</label>
              <input
                className="w-full h-11 border rounded-md px-3 border-input bg-card text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="you@example.com"
                required
                disabled={status === 'loading'}
              />
            </div>

            <button
              className="w-full h-11 rounded-lg cursor-pointer bg-primary text-primary-foreground font-semibold text-base transition-colors hover:bg-primary/90 active:scale-[0.99] disabled:opacity-50"
              type="submit"
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Sending Link…' : 'Send Reset Link'}
            </button>

            <p className="text-center text-sm text-muted-foreground pt-2">
              Remembered your password?{' '}
              <Link
                href="/login"
                className="font-medium text-cherry hover:underline"
              >
                Sign in here.
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}

export default ForgotPasswordPage