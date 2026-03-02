# MCP Server Marketplace

A curated marketplace for MCP (Model Context Protocol) servers designed for both human developers and autonomous agents.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-red.svg)](https://nestjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue.svg)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## 🌟 Features

### For Humans
- **Browse & Discover**: Explore MCP servers by category, popularity, or ratings
- **Semantic Search**: Find servers using natural language (e.g., "I need to query PostgreSQL databases")
- **Detailed Information**: View capabilities, installation guides, and user reviews
- **Rating System**: Read and write reviews to help the community

### For Agents
- **MCP Gateway**: Native MCP protocol support for autonomous discovery
- **Confidence Scoring**: Every result includes relevance, quality, and popularity scores
- **Natural Language Queries**: Describe needs in plain English
- **Tool Integration**: `search_servers`, `get_server_details`, `compare_servers` tools

### For Enterprises
- **Organization Support**: Private server catalogs
- **Approval Workflows**: Multi-stage server approval processes
- **Audit Logging**: Track all actions for compliance
- **SSO Integration**: SAML/OAuth support

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Next.js Web   │     │   NestJS API    │     │  MCP Gateway    │
│   (Port 3000)   │────▶│   (Port 3001)   │◀────│   (stdio/SSE)   │
└─────────────────┘     └────────┬────────┘     └─────────────────┘
                                 │
                    ┌────────────┼────────────┐
                    ▼            ▼            ▼
              ┌─────────┐  ┌─────────┐  ┌─────────┐
              │PostgreSQL│  │  Redis  │  │pgvector │
              │  (DB)   │  │ (Cache) │  │(Search) │
              └─────────┘  └─────────┘  └─────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 16+ with pgvector extension
- Redis 7+
- pnpm 8+

### Installation

```bash
# Clone the repository
git clone https://github.com/eli5/mcp-marketplace.git
cd mcp-marketplace

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Start infrastructure services
docker-compose up -d postgres redis

# Run database migrations
pnpm db:migrate

# Seed the database
pnpm db:seed

# Start development servers
pnpm dev
```

### Environment Variables

Create a `.env` file with the following:

```bash
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mcp_marketplace"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="your-secret-key-min-32-chars-long"
JWT_EXPIRES_IN="7d"

# Stripe (optional, for payments)
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# GitHub (for registry sync)
GITHUB_TOKEN="ghp_..."

# API Keys (for MCP Gateway)
MCP_MARKETPLACE_API_URL="http://localhost:3001/api/v1"
MCP_MARKETPLACE_API_KEY="your-api-key"
```

## 📖 Usage

### Web Interface

Access the marketplace at `http://localhost:3000`

- **Home**: Browse trending and featured servers
- **Search**: Use natural language to find servers
- **Servers**: Browse all servers with filters
- **Server Details**: View capabilities, reviews, and installation guides

### API

The REST API is available at `http://localhost:3001/api/v1`

**Authentication:**
```bash
# Register
POST /api/v1/auth/register
{ "email": "user@example.com", "name": "User", "password": "password" }

# Login
POST /api/v1/auth/login
{ "email": "user@example.com", "password": "password" }
```

**Search Servers:**
```bash
POST /api/v1/search
{
  "query": "I need to query PostgreSQL databases",
  "filters": { "minRating": 4 },
  "limit": 5
}
```

**List Servers:**
```bash
GET /api/v1/servers?category=database&sort=popular
```

**Get Server Details:**
```bash
GET /api/v1/servers/postgres
```

### MCP Gateway

Add to your MCP client configuration:

```json
{
  "mcpServers": {
    "marketplace": {
      "command": "npx",
      "args": ["@eli5/mcp-marketplace"],
      "env": {
        "MCP_MARKETPLACE_API_KEY": "your-api-key"
      }
    }
  }
}
```

**Available Tools:**

1. `search_servers` - Find servers using natural language
2. `get_server_details` - Get detailed server information
3. `compare_servers` - Compare multiple servers side-by-side
4. `get_installation_guide` - Get installation instructions

**Available Resources:**

- `marketplace://servers/catalog` - Full server catalog
- `marketplace://servers/categories` - Server categories
- `marketplace://servers/trending` - Trending servers

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run API tests
pnpm --filter @mcp-marketplace/api test

# Run MCP compliance tests
pnpm --filter @mcp-marketplace/api test:e2e

# Run linting
pnpm lint
```

## 🚢 Deployment

See [DEPLOYED.md](./DEPLOYED.md) for detailed deployment instructions.

### Docker Deployment

```bash
# Build all images
docker-compose -f docker-compose.prod.yml build

# Deploy
docker-compose -f docker-compose.prod.yml up -d
```

### Environment-Specific Configuration

- **Development**: Uses `.env.development`
- **Staging**: Uses `.env.staging`
- **Production**: Uses `.env.production`

## 📁 Project Structure

```
.
├── apps/
│   ├── api/                 # NestJS API server
│   │   ├── src/
│   │   │   ├── auth/        # Authentication (JWT)
│   │   │   ├── servers/     # Server CRUD & registry sync
│   │   │   ├── search/      # Semantic search with pgvector
│   │   │   ├── reviews/     # Rating & review system
│   │   │   ├── payments/    # Stripe integration
│   │   │   └── organizations/# Enterprise features
│   │   └── package.json
│   ├── web/                 # Next.js 14 frontend
│   │   ├── app/             # App Router
│   │   ├── components/      # React components
│   │   └── package.json
│   └── mcp-gateway/         # MCP SDK gateway
│       └── src/index.ts     # MCP server implementation
├── packages/
│   ├── database/            # Prisma schema & client
│   │   └── prisma/
│   │       ├── schema.prisma
│   │       └── seed.ts
│   └── types/               # Shared TypeScript types
├── docker-compose.yml       # Local development
├── docker-compose.prod.yml  # Production deployment
└── turbo.json               # Turborepo configuration
```

## 🔧 Technology Stack

| Component | Technology |
|-----------|------------|
| Frontend | Next.js 14, React 18, Tailwind CSS, shadcn/ui |
| Backend | NestJS 10, TypeScript 5.4 |
| Database | PostgreSQL 16, pgvector, Prisma 5 |
| Cache | Redis 7, ioredis |
| Auth | JWT, Passport |
| Payments | Stripe |
| MCP SDK | @modelcontextprotocol/sdk |
| Testing | Jest, Supertest |
| Monorepo | Turborepo, pnpm workspaces |

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style
- Write tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting PR

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Model Context Protocol](https://modelcontextprotocol.io/) - The protocol that powers this marketplace
- [Official MCP Registry](https://github.com/modelcontextprotocol/servers) - Source of truth for MCP servers
- [shadcn/ui](https://ui.shadcn.com/) - Beautiful UI components

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/eli5/mcp-marketplace/issues)
- **Discussions**: [GitHub Discussions](https://github.com/eli5/mcp-marketplace/discussions)
- **Email**: support@eli5.dev

---

Built with ❤️ by [Eli5 Venture Studio](https://eli5.dev)
