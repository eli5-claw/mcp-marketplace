'use client'

import { useState } from 'react'
import { Star, Terminal, Github, ExternalLink, Copy, Check } from 'lucide-react'
import { cn, formatNumber, formatDate } from '@/lib/utils'

interface ServerDetailProps {
  server: any
}

export function ServerDetail({ server }: ServerDetailProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(server.installCommand)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const rating = server.rating || { average: 0, count: 0, breakdown: {} }
  const stats = server.stats || { downloadCount: 0, installCount: 0, viewCount: 0, lastWeekDownloads: 0 }

  return (
    <div className="container py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-2 mb-4">
          {server.categories?.map((category: string) => (
            <span
              key={category}
              className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground"
            >
              {category}
            </span>
          ))}
        </div>
        
        <h1 className="text-3xl font-bold mb-4">{server.name}</h1>
        
        <p className="text-lg text-muted-foreground max-w-3xl">
          {server.description}
        </p>
        
        <div className="mt-6 flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
            <span className="font-semibold">{rating.average}</span>
            <span className="text-muted-foreground">({rating.count} reviews)</span>
          </div>
          
          <div className="flex items-center gap-2 text-muted-foreground">
            <span>{formatNumber(stats.installCount)} installs</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4" />
            <span className="uppercase text-sm font-medium">{server.transport}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">v{server.version}</span>
          </div>
        </div>
      </div>

      {/* Install Command */}
      <div className="mb-8 p-4 bg-muted rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Install Command</span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <code className="block p-3 bg-background rounded border font-mono text-sm overflow-x-auto">
          {server.installCommand}
        </code>
      </div>

      {/* Links */}
      <div className="mb-8 flex flex-wrap gap-4">
        {server.repositoryUrl && (
          <a
            href={server.repositoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <Github className="h-4 w-4" />
            Repository
          </a>
        )}
        {server.homepageUrl && (
          <a
            href={server.homepageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ExternalLink className="h-4 w-4" />
            Homepage
          </a>
        )}
      </div>

      {/* Capabilities */}
      {server.capabilities?.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Capabilities</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {server.capabilities.map((cap: any, index: number) => (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs uppercase font-medium text-muted-foreground">
                    {cap.type}
                  </span>
                </div>
                <h3 className="font-medium">{cap.name}</h3>
                {cap.description && (
                  <p className="text-sm text-muted-foreground mt-1">{cap.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reviews */}
      {server.reviews?.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Reviews</h2>
          <div className="space-y-4">
            {server.reviews.map((review: any) => (
              <div key={review.id} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "h-4 w-4",
                            i < review.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-muted-foreground"
                          )}
                        />
                      ))}
                    </div>
                    <span className="font-medium">{review.title}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{review.content}</p>
                <div className="mt-2 text-sm text-muted-foreground">
                  By {review.author?.name || 'Anonymous'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Metadata */}
      <div className="text-sm text-muted-foreground">
        <p>Published: {formatDate(server.publishedAt)}</p>
        <p>Last updated: {formatDate(server.updatedAt)}</p>
      </div>
    </div>
  )
}
