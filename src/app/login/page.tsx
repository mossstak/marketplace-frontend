'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { api } from '../../api/api'
import { saveAuth } from '../../auth/auth'

const Login = () => {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setMessage('')
    setSubmitting(true)

    try {
      const res = await api.post<any>('/User/login', { email, password })
      const token = res.data.token ?? res.data.Token

      const role =
        res.data.role ??
        res.data.Role ??
        res.data.roles?.[0] ??
        res.data.Roles?.[0]

      const userId = res.data.userId ?? res.data.UserId

      if (!token) throw new Error('No token returned from API')
      if (!role) throw new Error('No role returned from API')

      saveAuth(token, role, userId)

      // Return to the page that sent the user here (same-origin paths only)
      const next = new URLSearchParams(window.location.search).get('next')
      if (next && next.startsWith('/') && !next.startsWith('//') && !next.includes('\\')) router.push(next)
      else if (role === 'Admin') router.push('/admin/dashboard')
      else if (role === 'Seller') router.push('/seller/dashboard')
      else router.push('/buyer/dashboard')
    } catch (err: any) {
      const data = err?.response?.data
      const status = err?.response?.status
      setMessage(
        typeof data === 'string' && data
          ? data
          : status === 401 || status === 400
            ? "That email and password don't match an account. Check them and try again."
            : err?.message || 'Login failed. Please try again.',
      )
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8 sm:px-6 sm:py-16">
      <div className="bg-card shadow-xs rounded-xl border border-border p-6 sm:p-10">
        <header className="mb-6 sm:mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl text-foreground">
            Login
          </h1>
        </header>
        <form
          onSubmit={onSubmit}
          className="space-y-5 text-foreground"
        >
          {message && (
            <div className="text-destructive text-sm bg-destructive/10 border border-destructive/30 p-3 rounded-lg whitespace-pre-wrap" role="alert">
              {message}
            </div>
          )}

          <div className="flex flex-col space-y-1.5">
            <label htmlFor="login-email" className="font-semibold text-sm">Email</label>
            <input
              id="login-email"
              autoComplete="email"
              className="w-full h-11 border rounded-md px-3 border-input bg-card text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="flex flex-col space-y-1.5">
            <label htmlFor="login-password" className="font-semibold text-sm">Password</label>
            <input
              id="login-password"
              autoComplete="current-password"
              className="w-full h-11 border rounded-md px-3 border-input bg-card text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            className="w-full h-11 rounded-lg cursor-pointer bg-primary text-primary-foreground font-semibold text-base transition-colors hover:bg-primary/90 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
          <p className="text-center text-sm text-muted-foreground pt-2">
            Forgot your password?{' '}
            <Link
              href="/forgot-password"
              className="font-semibold text-cherry underline-offset-4 hover:underline"
            >
              Reset it here.
            </Link>
          </p>

          <p className="text-center text-sm text-muted-foreground pt-2">
            Don&apos;t have an account?{' '}
            <Link
              href="/register"
              className="font-semibold text-cherry underline-offset-4 hover:underline"
            >
              Register Here
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export default Login
