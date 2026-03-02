'use client'

import Link from 'next/link'
import { Search, Menu, X, Server } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Server className="h-6 w-6" />
            <span className="font-bold">MCP Marketplace</span>
          </Link>
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link href="/servers" className="transition-colors hover:text-foreground/80">
              Servers
            </Link>
            <Link href="/search" className="transition-colors hover:text-foreground/80">
              Search
            </Link>
            <Link href="/docs" className="transition-colors hover:text-foreground/80">
              Docs
            </Link>
          </nav>
        </div>
        
        <div className="flex flex-1 items-center justify-end space-x-4">
          <div className="hidden md:flex items-center space-x-4">
            <Link
              href="/search"
              className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2"
            >
              <Search className="mr-2 h-4 w-4" />
              Search
            </Link>
          </div>
          
          <button
            className="md:hidden inline-flex items-center justify-center rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      
      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t">
          <div className="container py-4 space-y-3">
            <Link
              href="/servers"
              className="block px-2 py-1 text-sm font-medium hover:bg-accent rounded"
              onClick={() => setMobileMenuOpen(false)}
            >
              Servers
            </Link>
            <Link
              href="/search"
              className="block px-2 py-1 text-sm font-medium hover:bg-accent rounded"
              onClick={() => setMobileMenuOpen(false)}
            >
              Search
            </Link>
            <Link
              href="/docs"
              className="block px-2 py-1 text-sm font-medium hover:bg-accent rounded"
              onClick={() => setMobileMenuOpen(false)}
            >
              Docs
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
