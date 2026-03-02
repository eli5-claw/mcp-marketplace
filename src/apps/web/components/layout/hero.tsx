'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Sparkles } from 'lucide-react'

interface HeroProps {
  categories: { name: string; count: number }[]
}

export function Hero({ categories }: HeroProps) {
  const [query, setQuery] = useState('')
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`)
    }
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/50 py-20 md:py-32">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center space-y-8 text-center">
          <div className="space-y-4">
            <div className="inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium">
              <Sparkles className="mr-2 h-4 w-4" />
              <span>Now with semantic search</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl">
              Discover MCP Servers
            </h1>
            <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
              Find, compare, and install Model Context Protocol servers for your AI agents.
              <br className="hidden sm:inline" />
              The largest curated marketplace for MCP servers.
            </p>
          </div>
          
          <form onSubmit={handleSearch} className="w-full max-w-lg">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search servers (e.g., 'database', 'filesystem', 'slack')..."
                className="w-full rounded-full border bg-background px-10 py-4 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Search
              </button>
            </div>
          </form>
          
          <div className="flex flex-wrap justify-center gap-2">
            {categories.slice(0, 6).map((category) => (
              <a
                key={category.name}
                href={`/servers?category=${category.name}`}
                className="rounded-full border bg-background px-3 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                {category.name}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
