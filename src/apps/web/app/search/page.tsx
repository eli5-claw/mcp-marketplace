'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Search as SearchIcon, Sparkles } from 'lucide-react'
import { searchServers } from '@/lib/api'

function SearchPageContent() {
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  
  const [query, setQuery] = useState(initialQuery)
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    if (initialQuery) {
      handleSearch(initialQuery)
    }
  }, [initialQuery])

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return
    
    setLoading(true)
    setSearched(true)
    try {
      const data = await searchServers(searchQuery, { limit: 10 })
      setResults(data.results)
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSearch(query)
  }

  return (
    <div className="container py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Semantic Search</h1>
        <p className="text-muted-foreground">
          Describe what you need in natural language. Our AI will find the best MCP servers for your use case.
        </p>
      </div>

      <form onSubmit={onSubmit} className="mb-8">
        <div className="relative">
          <SearchIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="e.g., 'I need to query PostgreSQL databases and export results as JSON'"
            className="w-full rounded-xl border bg-background px-12 py-4 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {searched && !loading && results.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No servers found matching your query. Try a different description.
        </div>
      )}

      <div className="space-y-4">
        {results.map((result) => (
          <a
            key={result.server.id}
            href={`/servers/${result.server.slug}`}
            className="block p-6 rounded-xl border bg-card hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold">{result.server.name}</h3>
                  <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                    <Sparkles className="mr-1 h-3 w-3" />
                    {Math.round(result.scores.confidence * 100)}% match
                  </span>
                </div>
                
                <p className="text-muted-foreground mb-3">{result.server.description}</p>
                
                <p className="text-sm text-muted-foreground mb-3">
                  {result.explanation}
                </p>

                {result.matchedCapabilities.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {result.matchedCapabilities.map((cap: string) => (
                      <span
                        key={cap}
                        className="inline-flex items-center rounded bg-secondary px-2 py-1 text-xs"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                )}

                <code className="block p-2 bg-muted rounded text-sm font-mono">
                  {result.server.installCommand}
                </code>
              </div>
            </div>

            <div className="mt-4 flex gap-4 text-sm text-muted-foreground">
              <div>Relevance: {Math.round(result.scores.relevance * 100)}%</div>
              <div>Quality: {Math.round(result.scores.quality * 100)}%</div>
              <div>Popularity: {Math.round(result.scores.popularity * 100)}%</div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="container py-8">Loading...</div>}>
      <SearchPageContent />
    </Suspense>
  )
}
