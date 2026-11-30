'use client'

import axios from 'axios'
import { useEffect, useMemo, useState } from 'react'
import { api } from '@/api/api'
import { ConfirmDialog } from '@/components/ui/alert-dialog'
import { type AdminUser } from '@/types/user'

type EditForm = {
  firstName: string
  lastName: string
  email: string
}

type RoleFilter = 'ALL' | 'Seller' | 'Buyer'

export default function ViewUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [activeFilter, setActiveFilter] = useState<RoleFilter>('ALL')
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)
        setError('')
        const res = await api.get<AdminUser[]>('/User/all')
        setUsers(res.data)
      } catch (e: any) {
        const msg =
          e?.response?.data?.message ||
          (typeof e?.response?.data === 'string' ? e.response.data : '') ||
          e?.message ||
          'Failed to load users.'
        setError(msg)
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/User/delete/${id}`)
      setUsers((prev) => prev.filter((u) => u.id !== id))
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ||
        (typeof e?.response?.data === 'string' ? e.response.data : '') ||
        e?.message ||
        'Failed to delete user.'
      alert(msg)
    }
  }

  const handleSave = async (id: string, form: EditForm) => {
    await api.patch(`/User/edituser/${id}`, form)
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...form } : u)))
    setEditingId(null)
  }

  const filteredUsers = useMemo(() => {
    if (activeFilter === 'ALL') return users
    return users.filter((u) => u.roles?.includes(activeFilter))
  }, [users, activeFilter])

  const counts = useMemo(
    () => ({
      all: users.length,
      sellers: users.filter((u) => u.roles?.includes('Seller')).length,
      buyers: users.filter((u) => u.roles?.includes('Buyer')).length,
    }),
    [users],
  )

  if (loading) return <div role="status" className="p-6 text-sm text-muted-foreground">Loading accounts…</div>
  if (error) return <div className="p-6 text-destructive">{error}</div>

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl text-foreground">Manage Accounts</h1>
          <p className="text-sm text-muted-foreground mt-1">
            View, filter, edit, and remove marketplace user accounts.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="inline-flex rounded-lg bg-card p-1 border border-border self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveFilter('ALL')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeFilter === 'ALL'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            All ({counts.all})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('Seller')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeFilter === 'Seller'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Roasters ({counts.sellers})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('Buyer')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeFilter === 'Buyer'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Buyers ({counts.buyers})
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-card border border-border overflow-hidden">
        {filteredUsers.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">
            No accounts found in this category.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground bg-card">
                  <th className="py-3 pl-6 pr-4 font-semibold">Name</th>
                  <th className="py-3 px-4 font-semibold">Email</th>
                  <th className="py-3 px-4 font-semibold">Company</th>
                  <th className="py-3 px-4 font-semibold">Roles</th>
                  <th className="py-3 pl-4 pr-6 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredUsers.map((u) =>
                  editingId === u.id ? (
                    <EditRow
                      key={u.id}
                      user={u}
                      onCancel={() => setEditingId(null)}
                      onSave={(form) => handleSave(u.id, form)}
                    />
                  ) : (
                    <tr
                      key={u.id}
                      className="hover:bg-muted/50 transition-colors"
                    >
                      <td className="py-3.5 pl-6 pr-4 font-medium text-foreground whitespace-nowrap">
                        {u.firstName} {u.lastName}
                      </td>
                      <td className="py-3.5 px-4 text-foreground">{u.email}</td>
                      <td className="py-3.5 px-4 text-foreground">{u.companyName ?? '—'}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          {u.roles && u.roles.length > 0 ? (
                            u.roles.map((role) => (
                              <span
                                key={role}
                                className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground ring-1 ring-inset ring-border"
                              >
                                {role}
                              </span>
                            ))
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </div>
                      </td>
                      <td className="flex justify-around p-3">
                        <button
                          type="button"
                          className="font-medium text-cherry hover:text-cherry transition-colors mr-3"
                          onClick={() => setEditingId(u.id)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="font-medium text-destructive hover:text-destructive transition-colors"
                          onClick={() => setPendingDeleteId(u.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <ConfirmDialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => !open && setPendingDeleteId(null)}
        title="Delete this user?"
        description="This cannot be undone."
        confirmLabel="Delete"
        onConfirm={() => pendingDeleteId && handleDelete(pendingDeleteId)}
      />
    </div>
  )
}

function EditRow({
  user,
  onCancel,
  onSave,
}: {
  user: AdminUser
  onCancel: () => void
  onSave: (form: EditForm) => Promise<void>
}) {
  const [form, setForm] = useState<EditForm>({
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
  })
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')

  const handleSubmit = async () => {
    try {
      setSaving(true)
      setErr('')
      await onSave(form)
    } catch (e: unknown) {
      if (axios.isAxiosError(e)) {
        const data = e.response?.data
        setErr(typeof data === 'string' ? data : 'Failed to save changes.')
      } else {
        setErr('Failed to save changes.')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <tr className="bg-card">
      <td className="py-3 pl-6 pr-4 align-top">
        <div className="flex gap-2">
          <input
            className="w-full rounded border border-border bg-card text-foreground px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
            value={form.firstName}
            onChange={(e) =>
              setForm((p) => ({ ...p, firstName: e.target.value }))
            }
            placeholder="First"
          />
          <input
            className="w-full rounded border border-border bg-card text-foreground px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
            value={form.lastName}
            onChange={(e) =>
              setForm((p) => ({ ...p, lastName: e.target.value }))
            }
            placeholder="Last"
          />
        </div>
      </td>
      <td className="py-3 px-4 align-top">
        <input
          className="w-full rounded border border-border bg-card text-foreground px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          placeholder="Email"
        />
        {err && <p className="text-destructive text-sm mt-1">{err}</p>}
      </td>
      <td className="py-3 px-4 align-top">
        <div className="flex flex-wrap gap-1.5 pt-1">
          {user.roles && user.roles.length > 0 ? (
            user.roles.map((role) => (
              <span
                key={role}
                className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground ring-1 ring-inset ring-border"
              >
                {role}
              </span>
            ))
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </div>
      </td>
      <td className="flex justify-around p-3">
        <button
          type="button"
          className="text-success hover:text-success font-medium transition-colors mr-3 disabled:opacity-50"
          disabled={saving}
          onClick={handleSubmit}
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
        <button
          type="button"
          className="text-muted-foreground hover:text-foreground font-medium transition-colors disabled:opacity-50"
          disabled={saving}
          onClick={onCancel}
        >
          Cancel
        </button>
      </td>
    </tr>
  )
}
