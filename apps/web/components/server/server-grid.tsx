import Link from 'next/link'
import { Star, Download, Terminal } from 'lucide-react'
import { cn, formatNumber } from '@/lib/utils'

interface ServerCardProps {
  server: {
    id: string
    slug: string
    name: string
    shortDescription?: string
    rating: { average: number; count: number }
    stats: { installCount: number }
    categories: string[]
    transport: string
    runtime: string
  }
}

export function ServerCard({ server }: ServerCardProps) {
  return (
    <Link
      href={`/servers/${server.slug}`}
      className="group flex flex-col rounded-lg border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:border-primary/50"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
            {server.name}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
            {server.shortDescription || 'No description available'}
          </p>
        </div>
      </div>
      
      <div className="mt-4 flex flex-wrap gap-2">
        {server.categories.slice(0, 3).map((category) => (
          <span
            key={category}
            className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
          >
            {category}
          </span>
        ))}
      </div>
      
      <div className="mt-auto pt-4 flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium">{server.rating?.average || 0}</span>
            <span>({server.rating?.count || 0})</span>
          </div>
          
          <div className="flex items-center gap-1">
            <Download className="h-4 w-4" />
            <span>{formatNumber(server.stats?.installCount || 0)}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <Terminal className="h-4 w-4" />
          <span className="uppercase text-xs">{server.transport}</span>
        </div>
      </div>
    </Link>
  )
}

interface ServerGridProps {
  servers: ServerCardProps['server'][]
}

export function ServerGrid({ servers }: ServerGridProps) {
  if (servers.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No servers found
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {servers.map((server) => (
        <ServerCard key={server.id} server={server} />
      ))}
    </div>
  )
}
