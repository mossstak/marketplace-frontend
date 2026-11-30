'use client'

import axios from 'axios'
import Link from 'next/link'
import { type FormEvent, useState } from 'react'
import { api } from '@/api/api'

interface RegisterForm {
  Email: string
  Password: string
  ConfirmPassword: string
  FirstName: string
  LastName: string
}

const initialForm: RegisterForm = {
  Email: '',
  Password: '',
  ConfirmPassword: '',
  FirstName: '',
  LastName: '',
}

export default function RegisterPage() {
  const [form, setForm] = useState<RegisterForm>(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)

  const updateField = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const validateForm = () => {
    if (!form.Email.trim() || !form.Password || !form.ConfirmPassword) {
      return 'Email and password are required.'
    }
    if (!form.FirstName.trim() || !form.LastName.trim()) {
      return 'First name and last name are required.'
    }
    if (form.Password.length < 8) {
      return 'Password must be at least 8 characters long.'
    }
    if (form.Password !== form.ConfirmPassword) {
      return 'Passwords do not match.'
    }
    return ''
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setIsSuccess(false)

    const validationMessage = validateForm()
    if (validationMessage) {
      setMessage(validationMessage)
      return
    }

    try {
      setSubmitting(true)
      // Assign default Buyer role on submission
      await api.post('/User/register', {
        ...form,
        Role: 'Buyer',
      })
      setIsSuccess(true)
      setMessage('Registration successful! You can log in to your account now.')
      setForm(initialForm)
    } catch (error: unknown) {
      setIsSuccess(false)
      if (axios.isAxiosError(error)) {
        const data = error.response?.data
        if (typeof data === 'string') {
          setMessage(data)
        } else if (data && typeof data === 'object' && 'message' in data) {
          setMessage(String(data.message))
        } else {
          setMessage('Registration failed. Please check your information.')
        }
      } else {
        setMessage('Registration failed.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8 sm:px-6 sm:py-16">
      <div className="bg-card shadow-xs rounded-xl border border-border p-6 sm:p-10">
        <header className="mb-6 sm:mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl text-foreground">
            Create your account
          </h1>
          <p className="text-muted-foreground mt-2 text-sm sm:text-base">
            Join Roaster&apos;s Market to discover artisan single-origin coffees.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 text-foreground"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="FirstName"
                className="block text-sm font-medium text-foreground"
              >
                First name
              </label>
              <input
                id="FirstName"
                className="mt-1.5 w-full h-11 rounded-md border border-input bg-card px-3 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                name="FirstName"
                value={form.FirstName}
                onChange={updateField}
                placeholder="Jane"
                required
              />
            </div>
            <div>
              <label
                htmlFor="LastName"
                className="block text-sm font-medium text-foreground"
              >
                Last name
              </label>
              <input
                id="LastName"
                className="mt-1.5 w-full h-11 rounded-md border border-input bg-card px-3 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                name="LastName"
                value={form.LastName}
                onChange={updateField}
                placeholder="Doe"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="Email"
              className="block text-sm font-medium text-foreground"
            >
              Email address
            </label>
            <input
              id="Email"
              type="email"
              className="mt-1.5 w-full h-11 rounded-md border border-input bg-card px-3 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              name="Email"
              value={form.Email}
              onChange={updateField}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="Password"
                className="block text-sm font-medium text-foreground"
              >
                Password
              </label>
              <input
                id="Password"
                type="password"
                className="mt-1.5 w-full h-11 rounded-md border border-input bg-card px-3 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                name="Password"
                value={form.Password}
                onChange={updateField}
                placeholder="••••••••"
                required
              />
            </div>
            <div>
              <label
                htmlFor="ConfirmPassword"
                className="block text-sm font-medium text-foreground"
              >
                Confirm password
              </label>
              <input
                id="ConfirmPassword"
                type="password"
                className="mt-1.5 w-full h-11 rounded-md border border-input bg-card px-3 text-base sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                name="ConfirmPassword"
                value={form.ConfirmPassword}
                onChange={updateField}
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {message && (
            <div
              className={`rounded-xl px-4 py-3 text-sm border ${
                isSuccess
                  ? 'bg-success/10 border-success/30 text-success'
                  : 'bg-destructive/10 border-destructive/30 text-destructive'
              }`}
            >
              <p>{message}</p>
              {isSuccess && (
                <div className="mt-3">
                  <Link
                    href="/login"
                    className="inline-flex h-10 items-center justify-center text-sm font-semibold px-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    Go to Login
                  </Link>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11 px-6 text-base rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer text-sm"
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>

          <p className="text-center text-sm text-muted-foreground pt-2">
            Already have an account?{' '}
            <br/>
            <Link
              href="/login"
              className="font-semibold text-cherry underline-offset-4 hover:underline"
            >
              Log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
