# MCP Server Marketplace

A curated marketplace for MCP (Model Context Protocol) servers designed for both human developers and autonomous agents.

## Quick Start

```bash
# Start all services
docker-compose up -d

# Run migrations
pnpm db:migrate

# Seed data
pnpm db:seed

# Start development
pnpm dev
```

## Services

- **Web**: Next.js 14 frontend (http://localhost:3000)
- **API**: NestJS backend (http://localhost:3001)
- **MCP Gateway**: TypeScript MCP SDK (stdio transport)
- **Database**: PostgreSQL 16 + pgvector
- **Cache**: Redis 7

## Project Structure

```
.
├── apps/
│   ├── web/                 # Next.js frontend
│   ├── api/                 # NestJS API
│   └── mcp-gateway/         # MCP Gateway
├── packages/
│   ├── database/            # Prisma schema & migrations
│   ├── types/               # Shared TypeScript types
│   └── ui/                  # Shared UI components
├── docker-compose.yml
└── README.md
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mcp_marketplace"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="7d"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# GitHub (for registry sync)
GITHUB_TOKEN="ghp_..."
```

## Development

```bash
# Install dependencies
pnpm install

# Start all services in dev mode
pnpm dev

# Run tests
pnpm test

# Build for production
pnpm build
```

## API Documentation

API documentation is available at `/api/docs` when running the API service.

## MCP Gateway Usage

```json
{
  "mcpServers": {
    "marketplace": {
      "command": "npx",
      "args": ["@eli5/mcp-marketplace"],
      "env": {
        "MCP_MARKETPLACE_API_KEY": "your_api_key"
      }
    }
  }
}
```

## License

MIT
