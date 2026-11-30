import Hero from '@/components/Hero'
import RoasterCarousel from '@/components/RoasterCarousel'
import { api } from '@/api/api'
import type { RoasterDetails } from '@/types/roaster'

export const dynamic = 'force-dynamic'

export default async function Page() {
  let roasters: RoasterDetails[] = []
  let roastersFailed = false

  try {
    const res = await api.get<RoasterDetails[]>('/RoasterProfile/all')
    roasters = res.data ?? []
  } catch {
    roastersFailed = true
  }
  return (
    <div className="min-h-dvh font-sans bg-secondary text-foreground antialiased transition-colors duration-200">
      {/* Hero Section */}
      <section className="w-full">
        <Hero />
      </section>

      {/* Featured Roasters Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-10">
        <div className="flex flex-col gap-10">
          <div className="flex items-end justify-between border-b-2 border-foreground pb-4">
            <div>
              <h2 className="text-3xl sm:text-4xl text-foreground">
                Featured Roasters
              </h2>
              <p className="text-base text-muted-foreground mt-2 max-w-prose">
                Explore handcrafted micro-lots directly from independent
                roasters
              </p>
            </div>
          </div>

          <div className="w-full">
            {roastersFailed ? (
              <p role="status" className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
                Roasters couldn&apos;t load right now. Please try again shortly.
              </p>
            ) : (
              <RoasterCarousel roasters={roasters} />
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
