import { Hero } from '@/components/layout/hero'
import { ServerGrid } from '@/components/server/server-grid'
import { getServers, getCategories, getTrending } from '@/lib/api'

export const dynamic = 'force-dynamic'

export default async function Home() {
  let servers = { data: [] }
  let categories = []
  let trending = []

  try {
    const [serversRes, categoriesRes, trendingRes] = await Promise.all([
      getServers({ perPage: 12 }),
      getCategories(),
      getTrending(6),
    ])
    servers = serversRes
    categories = categoriesRes
    trending = trendingRes
  } catch (error) {
    console.error('Failed to fetch data:', error)
  }

  return (
    <div className="min-h-screen">
      <Hero categories={categories} />
      
      {/* Trending Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">Trending Servers</h2>
          <a href="/servers" className="text-sm text-muted-foreground hover:text-foreground">
            View all →
          </a>
        </div>
        <ServerGrid servers={trending} />
      </section>

      {/* All Servers Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-muted/50">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">Featured Servers</h2>
        </div>
        <ServerGrid servers={servers.data} />
      </section>

      {/* Categories Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <h2 className="text-2xl font-bold mb-8">Browse by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {categories.map((category: any) => (
            <a
              key={category.name}
              href={`/servers?category=${category.name}`}
              className="p-4 rounded-lg border bg-card hover:bg-accent transition-colors"
            >
              <div className="font-medium capitalize">{category.name}</div>
              <div className="text-sm text-muted-foreground">{category.count} servers</div>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
