'use client'

import { useEffect, useState } from 'react'
import { api } from '@/api/api'
import { type RoasterDetails } from '@/types/roaster'
import { CheckCircle, XCircle, Clock, Store, AlertCircle, RefreshCw } from 'lucide-react'

export default function AdminRoastersPage() {
  const [roasters, setRoasters] = useState<RoasterDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoadingId, setActionLoadingId] = useState<string | number | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const fetchRoasters = async () => {
    try {
      setLoading(true)
      setError('')
      const res = await api.get<RoasterDetails[]>('/api/admin/roasters')
      setRoasters(res.data ?? [])
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load roaster profiles.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRoasters()
  }, [])

  const handleUpdateStatus = async (roasterId: string | number, newStatus: 'Approved' | 'Rejected' | 'Pending') => {
    try {
      setActionLoadingId(roasterId)
      setFeedback(null)
      await api.patch(`/api/admin/roasters/${roasterId}/status`, { status: newStatus })

      setRoasters((prev) =>
        prev.map((r) =>
          String(r.id) === String(roasterId) ? { ...r, approvalStatus: newStatus } : r
        )
      )
      setFeedback(`Roaster status successfully updated to "${newStatus}".`)
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to update roaster status.')
    } finally {
      setActionLoadingId(null)
    }
  }

  const getStatusBadge = (status: any) => {
    if (status === 'Approved' || status === 1 || status === 'approved') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-success/20 text-success border border-success/30">
          <CheckCircle className="size-3.5" /> Approved
        </span>
      )
    }
    if (status === 'Rejected' || status === 2 || status === 'rejected') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-destructive/20 text-destructive border border-destructive/30">
          <XCircle className="size-3.5" /> Rejected
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-warning/20 text-warning border border-warning/30">
        <Clock className="size-3.5" /> Pending
      </span>
    )
  }

  return (
    <div className="bg-card text-card-foreground border border-border w-full p-6 sm:p-8 rounded-xl shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-3xl sm:text-4xl text-foreground flex items-center gap-2">
            <Store className="size-6 text-cherry" /> Roaster Verification
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review and manage seller approval statuses for public storefront display.
          </p>
        </div>
        <button
          onClick={fetchRoasters}
          disabled={loading}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg border border-border bg-card text-sm font-medium text-foreground hover:text-foreground transition disabled:opacity-50"
        >
          <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl border border-success/30 bg-success/10 text-success text-sm flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-success hover:text-foreground text-sm">
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl border border-destructive/40 bg-destructive/10 text-destructive text-sm flex items-center gap-2">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-muted-foreground">Loading roaster applications…</div>
      ) : roasters.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground">No roaster profiles found.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-foreground">
            <thead className="bg-card text-sm text-muted-foreground border-b border-border">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Company Name</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Website</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {roasters.map((r) => {
                const isActing = actionLoadingId === r.id
                return (
                  <tr key={r.id} className="hover:bg-accent transition">
                    <td className="px-4 py-3 text-sm text-muted-foreground">#{r.id}</td>
                    <td className="px-4 py-3 font-semibold text-foreground">
                      {r.companyName || 'Unnamed Roastery'}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {[r.city, r.country].filter(Boolean).join(', ') || 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {r.websiteUrl ? (
                        <a
                          href={r.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cherry hover:underline"
                        >
                          Visit
                        </a>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{getStatusBadge(r.approvalStatus)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isActing}
                          onClick={() => handleUpdateStatus(r.id, 'Approved')}
                          className="h-9 px-3 rounded-lg text-sm font-semibold bg-success/20 text-success hover:bg-success/30 border border-success/30 transition disabled:opacity-50 cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={isActing}
                          onClick={() => handleUpdateStatus(r.id, 'Rejected')}
                          className="h-9 px-3 rounded-lg text-sm font-semibold bg-destructive/20 text-destructive hover:bg-destructive/30 border border-destructive/30 transition disabled:opacity-50 cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
