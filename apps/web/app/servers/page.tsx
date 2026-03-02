'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { ServerGrid } from '@/components/server/server-grid'
import { getServers, getCategories } from '@/lib/api'

function ServersPageContent() {
  const searchParams = useSearchParams()
  const category = searchParams.get('category')
  const search = searchParams.get('search')
  
  const [servers, setServers] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState(category || '')

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      try {
        const [serversData, categoriesData] = await Promise.all([
          getServers({ category: activeCategory || undefined, search: search || undefined }),
          getCategories(),
        ])
        setServers(serversData.data)
        setCategories(categoriesData)
      } catch (error) {
        console.error('Failed to load servers:', error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [activeCategory, search])

  return (
    <div className="container py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">MCP Servers</h1>
      
      {/* Category Filter */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory('')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeCategory === ''
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setActiveCategory(cat.name)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat.name
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <ServerGrid servers={servers} />
      )}
    </div>
  )
}

export default function ServersPage() {
  return (
    <Suspense fallback={<div className="container py-8">Loading...</div>}>
      <ServersPageContent />
    </Suspense>
  )
}
