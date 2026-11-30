import React from 'react'
import { api } from '@/api/api'
import { type RoasterDetails } from '@/types/roaster'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

const getRoasters = async () => {
  try {
    const res = await api.get<RoasterDetails[]>('/RoasterProfile/all')
    return { roasters: res.data ?? [], error: '' }
  } catch {
    return {
      roasters: [],
      error: 'Failed to load roasters',
    }
  }
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export default async function Page() {
  const { roasters, error } = await getRoasters()
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="text-4xl sm:text-5xl text-foreground border-b-2 border-foreground pb-4">Roasters</h1>
      {error && <p className="mt-4 text-destructive text-center">{error}</p>}
      {!error && roasters.length === 0 && (
        <p className="mt-4 text-center text-muted-foreground">No roasters yet.{' '}<Link href="/become-roaster" className="font-medium text-cherry hover:underline">Become the first roaster</Link></p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {roasters.map((roaster) => {
          const roasterId = roaster.userId
          const name = roaster.companyName || 'Unnamed Roaster'
          return (
            <div
              className="w-full rounded-lg border border-border bg-card p-6 flex flex-col justify-between transition-colors hover:border-foreground/40"
              key={roasterId ?? name}
            >
              <div>
                <h2 className="text-xl text-foreground">{name}</h2>
                {(roaster.city || roaster.country) && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {[roaster.city, roaster.country].filter(Boolean).join(', ')}
                  </p>
                )}
              </div>
              <div className="mt-6 pt-4 border-t border-dashed border-border">
                <Link
                  href={`/roaster/${roasterId}__${slugify(name)}`}
                  className="inline-block text-sm font-semibold text-cherry underline underline-offset-4 hover:no-underline"
                >
                  View details
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
