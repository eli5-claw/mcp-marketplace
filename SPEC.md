# MCP Server Marketplace - Technical Specification

## Executive Summary

A curated marketplace for MCP (Model Context Protocol) servers designed for both human developers and autonomous agents. The platform enables natural language discovery, quality assurance through ratings/reviews, and enterprise-grade governance features.

**Key Differentiator:** Agent-native discovery API where agents describe needs in plain English and receive ranked MCP servers with confidence scores.

---

## 1. System Architecture

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
├─────────────────────────────┬───────────────────────────────────────────────┤
│   Human Web Interface       │   Agent API Clients                           │
│   (React/Next.js SPA)       │   (Any MCP-compatible agent)                  │
└──────────────┬──────────────┴───────────────────────┬───────────────────────┘
               │                                      │
               ▼                                      ▼
┌─────────────────────────────┐         ┌─────────────────────────────────────┐
│   Web Gateway (Next.js)     │         │   MCP Gateway (SSE/stdio)           │
│   - SSR for SEO             │         │   - Agent-native protocol           │
│   - Auth & sessions         │         │   - Streaming responses             │
└──────────────┬──────────────┘         └──────────────┬──────────────────────┘
               │                                       │
               └───────────────────┬───────────────────┘
                                   ▼
                    ┌─────────────────────────────┐
                    │      API Gateway            │
                    │   - Rate limiting           │
                    │   - Auth (JWT/API keys)     │
                    │   - Request routing         │
                    └──────────────┬──────────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         ▼                         ▼                         ▼
┌─────────────────┐    ┌─────────────────────┐    ┌─────────────────────┐
│  Discovery      │    │  Registry Sync      │    │  Enterprise         │
│  Service        │    │  Service            │    │  Service            │
│  - Semantic     │    │  - MCP Registry     │    │  - Workflows        │
│    search       │    │    ingestion        │    │  - Governance       │
│  - Ranking      │    │  - Validation       │    │  - Private reg      │
└────────┬────────┘    └──────────┬──────────┘    └──────────┬──────────┘
         │                        │                          │
         └────────────────────────┼──────────────────────────┘
                                  ▼
                    ┌─────────────────────────────┐
                    │      Core Services          │
                    │  ┌───────────────────────┐  │
                    │  │  Server Catalog       │  │
                    │  │  - CRUD operations    │  │
                    │  │  - Versioning         │  │
                    │  └───────────────────────┘  │
                    │  ┌───────────────────────┐  │
                    │  │  Rating & Reviews     │  │
                    │  │  - Quality scores     │  │
                    │  │  - Review moderation  │  │
                    │  └───────────────────────┘  │
                    │  ┌───────────────────────┐  │
                    │  │  Analytics & Metrics  │  │
                    │  │  - Usage tracking     │  │
                    │  │  - Popularity scores  │  │
                    │  └───────────────────────┘  │
                    └──────────────┬──────────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         ▼                         ▼                         ▼
┌─────────────────┐    ┌─────────────────────┐    ┌─────────────────────┐
│  PostgreSQL     │    │  Redis              │    │  Vector DB          │
│  (Primary DB)   │    │  (Cache/Sessions)   │    │  (pgvector)         │
│  - Servers      │    │  - Rate limits      │    │  - Embeddings       │
│  - Users        │    │  - Hot data         │    │  - Semantic search  │
│  - Reviews      │    │  - Pub/sub          │    │                     │
└─────────────────┘    └─────────────────────┘    └─────────────────────┘
```

### 1.2 Component Descriptions

#### 1.2.1 Web Gateway
- **Purpose:** Human-facing interface
- **Technology:** Next.js 14 with App Router
- **Features:**
  - Server-side rendering for SEO
  - Real-time search with debouncing
  - Interactive server detail pages
  - User authentication (OAuth2/OIDC)
  - Admin dashboard for governance

#### 1.2.2 MCP Gateway
- **Purpose:** Agent-native protocol interface
- **Technology:** TypeScript MCP SDK
- **Features:**
  - SSE (Server-Sent Events) transport
  - Stdio transport for local agents
  - Streaming tool responses
  - Built-in tools for marketplace discovery

#### 1.2.3 Discovery Service
- **Purpose:** Semantic search and ranking
- **Technology:** Python/FastAPI + sentence-transformers
- **Features:**
  - Natural language query understanding
  - Embedding-based similarity search
  - Multi-factor ranking (relevance, quality, popularity)
  - Confidence scoring for agent queries

#### 1.2.4 Registry Sync Service
- **Purpose:** Ingest from official MCP Registry
- **Technology:** Node.js/BullMQ workers
- **Features:**
  - Scheduled sync from github.com/modelcontextprotocol/servers
  - Validation against MCP schema
  - Deduplication and conflict resolution
  - Changelog generation

#### 1.2.5 Enterprise Service
- **Purpose:** Private marketplace features
- **Technology:** Node.js/NestJS
- **Features:**
  - Organization-scoped servers
  - Approval workflows (multi-stage)
  - Compliance checking
  - Audit logging

---

## 2. Core Data Models

### 2.1 Server Entity

```typescript
interface MCPServer {
  // Identity
  id: string;                    // UUID v4
  slug: string;                  // URL-friendly identifier
  
  // Basic Info
  name: string;
  description: string;
  shortDescription: string;      // 140 chars for listings
  
  // Source
  source: 'registry' | 'community' | 'enterprise';
  registryUrl?: string;          // Link to official registry entry
  repositoryUrl: string;         // GitHub/GitLab URL
  homepageUrl?: string;
  
  // MCP Specifics
  transport: 'stdio' | 'sse' | 'websocket';
  runtime: 'node' | 'python' | 'docker' | 'binary';
  mcpVersion: string;            // MCP protocol version supported
  
  // Installation
  packageName?: string;          // npm/pypi package name
  installCommand: string;        // One-liner install
  configurationSchema: JSONSchema; // JSON Schema for config
  
  // Categorization
  categories: string[];          // Normalized tags
  capabilities: ServerCapability[];
  
  // Quality Metrics
  stats: ServerStats;
  rating: ServerRating;
  
  // Ownership
  ownerId: string;               // User or org ID
  organizationId?: string;       // For enterprise servers
  
  // Lifecycle
  status: 'pending' | 'approved' | 'rejected' | 'deprecated';
  publishedAt: Date;
  updatedAt: Date;
  version: string;               // Semantic version
}

interface ServerCapability {
  type: 'resource' | 'tool' | 'prompt';
  name: string;
  description: string;
  parameters?: JSONSchema;
}

interface ServerStats {
  downloadCount: number;
  installCount: number;
  viewCount: number;
  lastWeekDownloads: number;
}

interface ServerRating {
  average: number;               // 1-5 scale
  count: number;
  breakdown: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}
```

### 2.2 Review Entity

```typescript
interface Review {
  id: string;
  serverId: string;
  authorId: string;
  
  // Content
  rating: number;                // 1-5
  title: string;
  content: string;
  
  // Structured Feedback
  categories: {
    documentation: number;       // 1-5
    reliability: number;
    easeOfUse: number;
    performance: number;
  };
  
  // Verification
  verified: boolean;             // Verified purchase/install
  versionTested: string;
  
  // Engagement
  helpfulCount: number;
  
  // Moderation
  status: 'pending' | 'approved' | 'flagged' | 'removed';
  moderationNotes?: string;
  
  createdAt: Date;
  updatedAt: Date;
}
```

### 2.3 Organization & Enterprise

```typescript
interface Organization {
  id: string;
  slug: string;
  name: string;
  
  // Settings
  settings: {
    privateRegistry: boolean;
    requireApproval: boolean;
    allowedSources: ('registry' | 'community' | 'custom')[];
    complianceRules: ComplianceRule[];
  };
  
  // Members
  members: OrgMember[];
  
  // Workflows
  approvalWorkflows: ApprovalWorkflow[];
}

interface OrgMember {
  userId: string;
  role: 'owner' | 'admin' | 'curator' | 'member';
  joinedAt: Date;
}

interface ApprovalWorkflow {
  id: string;
  name: string;
  stages: WorkflowStage[];
  appliesTo: 'all' | 'external' | 'custom';
  customRules?: JSONLogic;
}

interface WorkflowStage {
  order: number;
  name: string;
  approverRoles: string[];
  autoApprove?: JSONLogic;       // Auto-approve if conditions met
  timeoutHours: number;
}
```

### 2.4 Search & Discovery

```typescript
interface SearchQuery {
  id: string;
  queryText: string;             // Natural language or keywords
  queryType: 'natural' | 'structured';
  
  // Context (for agents)
  agentContext?: {
    agentId: string;
    taskDescription: string;
    requiredCapabilities: string[];
    preferredTransport?: string;
    maxLatencyMs?: number;
  };
  
  // Filters
  filters: {
    categories?: string[];
    runtime?: string[];
    transport?: string[];
    minRating?: number;
    verifiedOnly?: boolean;
    organizationId?: string;
  };
  
  // Results
  results: SearchResult[];
  createdAt: Date;
}

interface SearchResult {
  serverId: string;
  rank: number;
  
  // Scoring
  scores: {
    relevance: number;           // 0-1, semantic similarity
    quality: number;             // 0-1, rating-based
    popularity: number;          // 0-1, usage-based
    confidence: number;          // 0-1, overall confidence
  };
  
  // Explanation (for agents)
  explanation: string;           // Why this server matches
  matchedCapabilities: string[];
}
```

### 2.5 Database Schema (PostgreSQL)

```sql
-- Core tables
CREATE TABLE servers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    short_description VARCHAR(280),
    
    source VARCHAR(50) NOT NULL CHECK (source IN ('registry', 'community', 'enterprise')),
    registry_url TEXT,
    repository_url TEXT NOT NULL,
    homepage_url TEXT,
    
    transport VARCHAR(50) NOT NULL,
    runtime VARCHAR(50) NOT NULL,
    mcp_version VARCHAR(50) NOT NULL,
    
    package_name VARCHAR(255),
    install_command TEXT NOT NULL,
    configuration_schema JSONB NOT NULL DEFAULT '{}',
    
    categories TEXT[] DEFAULT '{}',
    capabilities JSONB DEFAULT '[]',
    
    stats JSONB NOT NULL DEFAULT '{"downloadCount":0,"installCount":0,"viewCount":0,"lastWeekDownloads":0}',
    rating JSONB NOT NULL DEFAULT '{"average":0,"count":0,"breakdown":{"1":0,"2":0,"3":0,"4":0,"5":0}}',
    
    owner_id UUID NOT NULL REFERENCES users(id),
    organization_id UUID REFERENCES organizations(id),
    
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    published_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    version VARCHAR(50) NOT NULL,
    
    -- Full-text search
    search_vector tsvector,
    
    -- Embedding for semantic search (using pgvector)
    embedding VECTOR(384)
);

-- Reviews
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    server_id UUID NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES users(id),
    
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    categories JSONB NOT NULL,
    
    verified BOOLEAN DEFAULT FALSE,
    version_tested VARCHAR(50),
    
    helpful_count INTEGER DEFAULT 0,
    
    status VARCHAR(50) DEFAULT 'pending',
    moderation_notes TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Organizations
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    settings JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Organization members
CREATE TABLE org_members (
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL,
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (organization_id, user_id)
);

-- Approval workflows
CREATE TABLE approval_workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    stages JSONB NOT NULL DEFAULT '[]',
    applies_to VARCHAR(50) NOT NULL,
    custom_rules JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Server submissions (for approval workflow)
CREATE TABLE server_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    server_id UUID REFERENCES servers(id),
    organization_id UUID REFERENCES organizations(id),
    submitted_by UUID REFERENCES users(id),
    workflow_id UUID REFERENCES approval_workflows(id),
    current_stage INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'pending',
    decisions JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

-- Audit log
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_id UUID,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_servers_status ON servers(status);
CREATE INDEX idx_servers_source ON servers(source);
CREATE INDEX idx_servers_org ON servers(organization_id);
CREATE INDEX idx_servers_categories ON servers USING GIN(categories);
CREATE INDEX idx_servers_search ON servers USING GIN(search_vector);
CREATE INDEX idx_servers_embedding ON servers USING ivfflat (embedding vector_cosine_ops);

CREATE INDEX idx_reviews_server ON reviews(server_id);
CREATE INDEX idx_reviews_status ON reviews(status);

CREATE INDEX idx_audit_org ON audit_logs(organization_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at);

-- Full-text search update trigger
CREATE OR REPLACE FUNCTION update_server_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := 
        setweight(to_tsvector('english', COALESCE(NEW.name, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.short_description, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'C') ||
        setweight(to_tsvector('english', COALESCE(array_to_string(NEW.categories, ' '), '')), 'B');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER server_search_update
    BEFORE INSERT OR UPDATE ON servers
    FOR EACH ROW
    EXECUTE FUNCTION update_server_search_vector();
```

---

## 3. API Specification

### 3.1 REST API

#### Authentication
```http
POST /api/v1/auth/token
Content-Type: application/json

{
  "grant_type": "client_credentials",
  "client_id": "your_client_id",
  "client_secret": "your_client_secret",
  "scope": "read:servers write:reviews"
}
```

#### Servers

**List Servers**
```http
GET /api/v1/servers?category=database&min_rating=4&sort=popular
Authorization: Bearer {token}

Response 200:
{
  "data": [
    {
      "id": "uuid",
      "slug": "postgres-mcp",
      "name": "PostgreSQL MCP Server",
      "shortDescription": "Query PostgreSQL databases via MCP",
      "rating": { "average": 4.8, "count": 127 },
      "stats": { "installCount": 5420 },
      "categories": ["database", "sql"],
      "transport": "stdio",
      "runtime": "node"
    }
  ],
  "pagination": {
    "page": 1,
    "perPage": 20,
    "total": 156
  }
}
```

**Get Server Details**
```http
GET /api/v1/servers/{slug}

Response 200:
{
  "id": "uuid",
  "slug": "postgres-mcp",
  "name": "PostgreSQL MCP Server",
  "description": "Full description...",
  "repositoryUrl": "https://github.com/...",
  "installCommand": "npx @modelcontextprotocol/server-postgres",
  "configurationSchema": { ... },
  "capabilities": [
    {
      "type": "tool",
      "name": "query",
      "description": "Execute SQL queries",
      "parameters": { ... }
    }
  ],
  "rating": { ... },
  "stats": { ... },
  "reviews": {
    "average": 4.8,
    "count": 127,
    "breakdown": { ... }
  }
}
```

**Create Server (Community)**
```http
POST /api/v1/servers
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "My Custom MCP Server",
  "description": "...",
  "repositoryUrl": "https://github.com/...",
  "transport": "stdio",
  "runtime": "node",
  "categories": ["custom"],
  "capabilities": [...]
}

Response 201:
{
  "id": "uuid",
  "slug": "my-custom-mcp",
  "status": "pending",
  "message": "Server submitted for review"
}
```

#### Semantic Search (Agent-Native)

**Natural Language Discovery**
```http
POST /api/v1/discover
Authorization: Bearer {token}
Content-Type: application/json

{
  "query": "I need to query a PostgreSQL database and get results as JSON",
  "context": {
    "agentId": "agent-123",
    "taskDescription": "Data analysis workflow",
    "requiredCapabilities": ["sql", "json"],
    "preferredTransport": "stdio"
  },
  "filters": {
    "minRating": 4,
    "verifiedOnly": true
  },
  "limit": 5
}

Response 200:
{
  "queryId": "uuid",
  "results": [
    {
      "server": {
        "id": "uuid",
        "slug": "postgres-mcp",
        "name": "PostgreSQL MCP Server",
        "installCommand": "npx @modelcontextprotocol/server-postgres"
      },
      "rank": 1,
      "scores": {
        "relevance": 0.94,
        "quality": 0.92,
        "popularity": 0.88,
        "confidence": 0.91
      },
      "explanation": "This server provides direct SQL query capabilities with JSON result formatting. It matches your PostgreSQL requirement and has high community adoption.",
      "matchedCapabilities": ["query", "json_export"]
    }
  ],
  "totalResults": 15
}
```

#### Reviews

**Submit Review**
```http
POST /api/v1/servers/{slug}/reviews
Authorization: Bearer {token}
Content-Type: application/json

{
  "rating": 5,
  "title": "Excellent PostgreSQL integration",
  "content": "Works flawlessly with my setup...",
  "categories": {
    "documentation": 5,
    "reliability": 5,
    "easeOfUse": 4,
    "performance": 5
  },
  "versionTested": "1.2.0"
}
```

#### Enterprise

**List Organization Servers**
```http
GET /api/v1/organizations/{orgSlug}/servers
Authorization: Bearer {token}

Response 200:
{
  "data": [...],
  "filters": {
    "approved": 45,
    "pending": 3,
    "rejected": 2
  }
}
```

**Submit for Approval**
```http
POST /api/v1/organizations/{orgSlug}/submissions
Authorization: Bearer {token}
Content-Type: application/json

{
  "serverId": "uuid",
  "workflowId": "uuid",
  "justification": "Needed for analytics team"
}
```

### 3.2 MCP Protocol Interface (Meta-Discovery)

The marketplace exposes itself as an MCP server for agent-native discovery.

#### Server Configuration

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

#### Available Tools

**1. search_servers**
```typescript
{
  name: "search_servers",
  description: "Search for MCP servers using natural language",
  parameters: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Natural language description of what you need"
      },
      requiredCapabilities: {
        type: "array",
        items: { type: "string" },
        description: "Specific capabilities the server must have"
      },
      preferredTransport: {
        type: "string",
        enum: ["stdio", "sse", "websocket"]
      },
      minRating: {
        type: "number",
        minimum: 1,
        maximum: 5
      },
      limit: {
        type: "number",
        default: 5,
        maximum: 20
      }
    },
    required: ["query"]
  }
}
```

Example usage:
```json
{
  "query": "I need to read and write files on the local filesystem",
  "preferredTransport": "stdio",
  "minRating": 4,
  "limit": 3
}
```

Response:
```json
{
  "results": [
    {
      "name": "Filesystem MCP Server",
      "slug": "filesystem",
      "description": "Secure file operations with configurable access controls",
      "installCommand": "npx @modelcontextprotocol/server-filesystem",
      "confidence": 0.96,
      "explanation": "Official MCP server for filesystem operations. Supports read, write, list, and search with directory-based access controls.",
      "rating": { "average": 4.7, "count": 342 },
      "capabilities": [
        { "type": "tool", "name": "read_file" },
        { "type": "tool", "name": "write_file" },
        { "type": "tool", "name": "list_directory" }
      ]
    }
  ]
}
```

**2. get_server_details**
```typescript
{
  name: "get_server_details",
  description: "Get detailed information about a specific MCP server",
  parameters: {
    type: "object",
    properties: {
      slug: {
        type: "string",
        description: "Server slug identifier"
      },
      includeReviews: {
        type: "boolean",
        default: false
      }
    },
    required: ["slug"]
  }
}
```

**3. compare_servers**
```typescript
{
  name: "compare_servers",
  description: "Compare multiple MCP servers side by side",
  parameters: {
    type: "object",
    properties: {
      slugs: {
        type: "array",
        items: { type: "string" },
        minItems: 2,
        maxItems: 5
      }
    },
    required: ["slugs"]
  }
}
```

**4. get_installation_guide**
```typescript
{
  name: "get_installation_guide",
  description: "Get step-by-step installation instructions for a server",
  parameters: {
    type: "object",
    properties: {
      slug: { type: "string" },
      runtime: {
        type: "string",
        enum: ["node", "python", "docker"]
      }
    },
    required: ["slug"]
  }
}
```

#### Available Resources

**1. Server Catalog**
```typescript
{
  uri: "marketplace://servers/catalog",
  name: "Full Server Catalog",
  mimeType: "application/json",
  description: "Complete list of all available MCP servers"
}
```

**2. Categories**
```typescript
{
  uri: "marketplace://servers/categories",
  name: "Server Categories",
  mimeType: "application/json",
  description: "Available server categories and counts"
}
```

**3. Trending Servers**
```typescript
{
  uri: "marketplace://servers/trending",
  name: "Trending Servers",
  mimeType: "application/json",
  description: "Most popular servers this week"
}
```

#### Available Prompts

**1. server_recommendation**
```typescript
{
  name: "server_recommendation",
  description: "Get personalized server recommendations based on use case",
  arguments: [
    {
      name: "use_case",
      description: "Describe what you're trying to accomplish",
      required: true
    },
    {
      name: "experience_level",
      description: "beginner, intermediate, or advanced",
      required: false
    }
  ]
}
```

---

## 4. Tech Stack Recommendation

### 4.1 Core Infrastructure

| Component | Technology | Rationale |
|-----------|------------|-----------|
| **API Gateway** | Kong or AWS API Gateway | Rate limiting, auth, routing |
| **Primary API** | Node.js + NestJS | Type safety, enterprise patterns, MCP SDK |
| **Discovery Service** | Python + FastAPI | ML/AI ecosystem, sentence-transformers |
| **Web Frontend** | Next.js 14 (App Router) | SSR, React Server Components, Vercel deployment |
| **Database** | PostgreSQL 16 + pgvector | ACID, JSONB, vector search extension |
| **Cache** | Redis 7 | Sessions, rate limits, hot data |
| **Queue** | BullMQ (Redis) | Background jobs, registry sync |
| **Search** | pgvector + embeddings | Single DB, no external dependencies |
| **Vector Embeddings** | sentence-transformers/all-MiniLM-L6-v2 | 384 dims, fast, good quality |

### 4.2 DevOps & Infrastructure

| Component | Technology |
|-----------|------------|
| **Container Runtime** | Docker + Docker Compose (local), Kubernetes (prod) |
| **CI/CD** | GitHub Actions |
| **Monitoring** | Datadog or Grafana + Prometheus |
| **Logging** | Datadog or ELK Stack |
| **Error Tracking** | Sentry |
| **CDN** | Cloudflare or Vercel Edge |

### 4.3 External Services

| Service | Purpose |
|---------|---------|
| **Clerk or Auth0** | Authentication (OAuth, SSO) |
| **Stripe** | Payments (enterprise plans) |
| **GitHub API** | Registry sync, repository metadata |
| **OpenAI/Anthropic** | Optional: query enhancement, explanations |

### 4.4 MCP Ecosystem

| Package | Purpose |
|---------|---------|
| `@modelcontextprotocol/sdk` | MCP protocol implementation |
| `@modelcontextprotocol/server-github` | Reference for registry sync |

---

## 5. MVP Scope

### 5.1 Must-Have (Weeks 1-4)

**Core Platform:**
- [ ] Server catalog with basic CRUD
- [ ] PostgreSQL + pgvector setup
- [ ] Basic REST API (list, get, search)
- [ ] Registry sync from official MCP servers
- [ ] Simple web UI (browse, search, detail pages)
- [ ] User authentication

**Agent Discovery:**
- [ ] Semantic search endpoint
- [ ] Basic embedding generation
- [ ] Confidence scoring
- [ ] MCP protocol gateway (stdio transport)
- [ ] `search_servers` tool

**Quality:**
- [ ] Rating system (1-5 stars)
- [ ] Basic review submission

### 5.2 Should-Have (Weeks 5-6)

- [ ] Advanced search filters
- [ ] Review helpfulness voting
- [ ] Server analytics (views, installs)
- [ ] Trending/popular algorithms
- [ ] MCP gateway SSE transport
- [ ] `get_server_details` tool
- [ ] Categories and tagging
- [ ] Server submission workflow

### 5.3 Nice-to-Have (Weeks 7-8)

- [ ] Organization support
- [ ] Private registry (basic)
- [ ] Approval workflows (simple 1-stage)
- [ ] `compare_servers` tool
- [ ] Admin dashboard
- [ ] Review moderation
- [ ] API rate limiting
- [ ] Webhook notifications

### 5.4 Post-MVP

- [ ] Enterprise SSO (SAML)
- [ ] Multi-stage approval workflows
- [ ] Compliance scanning
- [ ] Advanced analytics
- [ ] Server testing/validation
- [ ] Community features (discussions)
- [ ] Plugin ecosystem

---

## 6. 8-Week Implementation Roadmap

### Week 1: Foundation

**Goals:** Infrastructure and data layer

**Tasks:**
- [ ] Set up monorepo structure (Turborepo)
- [ ] PostgreSQL + pgvector Docker setup
- [ ] Design and create database schema
- [ ] Set up NestJS API project
- [ ] Implement Server entity and basic CRUD
- [ ] Set up Redis for caching
- [ ] Configure CI/CD pipeline (GitHub Actions)

**Deliverable:** Working API with server CRUD operations

### Week 2: Registry Integration

**Goals:** Data ingestion from official sources

**Tasks:**
- [ ] Implement GitHub API client
- [ ] Build registry sync worker (BullMQ)
- [ ] Parse MCP server manifests
- [ ] Validation against MCP schema
- [ ] Deduplication logic
- [ ] Scheduled sync jobs
- [ ] Seed database with official servers

**Deliverable:** Auto-populated server catalog from official registry

### Week 3: Semantic Search

**Goals:** Natural language discovery engine

**Tasks:**
- [ ] Set up Python FastAPI service
- [ ] Integrate sentence-transformers
- [ ] Build embedding pipeline
- [ ] Implement vector similarity search
- [ ] Create search API endpoint
- [ ] Confidence scoring algorithm
- [ ] Query result ranking

**Deliverable:** Working semantic search with confidence scores

### Week 4: MCP Gateway

**Goals:** Agent-native protocol support

**Tasks:**
- [ ] Set up MCP SDK project
- [ ] Implement stdio transport
- [ ] Build `search_servers` tool
- [ ] Build `get_server_details` tool
- [ ] Tool response formatting
- [ ] Error handling and retries
- [ ] Publish `@eli5/mcp-marketplace` package

**Deliverable:** Agents can discover servers via MCP protocol

### Week 5: Web Frontend

**Goals:** Human-facing interface

**Tasks:**
- [ ] Set up Next.js 14 project
- [ ] Design system setup (Tailwind + shadcn/ui)
- [ ] Server listing page with filters
- [ ] Server detail page
- [ ] Search interface
- [ ] Authentication integration (Clerk)
- [ ] Responsive design

**Deliverable:** Browseable web marketplace

### Week 6: Ratings & Reviews

**Goals:** Quality assurance system

**Tasks:**
- [ ] Review data model
- [ ] Submit review API
- [ ] Review listing on detail page
- [ ] Rating calculation and caching
- [ ] Review helpfulness voting
- [ ] Server stats tracking (views, installs)
- [ ] Trending algorithm

**Deliverable:** Full rating and review system

### Week 7: Enterprise Basics

**Goals:** Organization support

**Tasks:**
- [ ] Organization data model
- [ ] Org membership and roles
- [ ] Private server registry
- [ ] Server submission workflow
- [ ] Basic approval (approve/reject)
- [ ] Org-scoped API endpoints
- [ ] Admin dashboard v1

**Deliverable:** Organizations can manage private server catalogs

### Week 8: Polish & Launch

**Goals:** Production readiness

**Tasks:**
- [ ] API rate limiting
- [ ] Error tracking (Sentry)
- [ ] Performance monitoring
- [ ] Security audit
- [ ] Documentation
- [ ] Deploy to production
- [ ] Launch announcement prep

**Deliverable:** Production-ready MVP

---

## 7. Key Design Decisions

### 7.1 Why pgvector over Elasticsearch?

- **Simplicity:** Single database, fewer moving parts
- **Cost:** No additional service to run
- **Performance:** 384-dim vectors are fast in pgvector
- **Scale:** Can migrate to dedicated vector DB if needed later

### 7.2 Why NestJS for API?

- **TypeScript:** Type safety across the stack
- **Enterprise patterns:** Built-in DI, modules, guards
- **MCP SDK:** Native TypeScript support
- **Team familiarity:** Common in Node.js enterprise teams

### 7.3 Why FastAPI for Discovery?

- **ML ecosystem:** Easy integration with HuggingFace, PyTorch
- **Performance:** Async by default, very fast
- **Embedding models:** Python has best support
- **Microservice:** Isolated scaling for search workload

### 7.4 Confidence Scoring Formula

```
confidence = (
  relevance_score * 0.4 +
  quality_score * 0.3 +
  popularity_score * 0.2 +
  verification_boost * 0.1
)

Where:
- relevance_score = cosine_similarity(query_embedding, server_embedding)
- quality_score = normalized_rating / 5.0
- popularity_score = log(install_count) / log(max_installs)
- verification_boost = 1.0 if verified, 0.8 otherwise
```

---

## 8. Success Metrics

### 8.1 Platform Metrics

| Metric | Target (90 days post-launch) |
|--------|------------------------------|
| Registered servers | 500+ |
| Active agents using MCP gateway | 100+ |
| API requests/day | 10,000+ |
| Search queries/day | 1,000+ |
| Average confidence score | >0.75 |

### 8.2 Quality Metrics

| Metric | Target |
|--------|--------|
| Server rating coverage | 30% of servers have 5+ reviews |
| Average server rating | >4.0 |
| Search relevance (human eval) | >80% top-3 relevant |
| API uptime | 99.9% |

### 8.3 Enterprise Metrics

| Metric | Target (6 months) |
|--------|-------------------|
| Organizations onboarded | 20+ |
| Private servers | 100+ |
| Approval workflow completions | 200+ |

---

## 9. Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| MCP protocol changes | Medium | High | Abstract protocol layer, monitor spec |
| Registry sync failures | Low | Medium | Retry logic, alerting, manual fallback |
| Search quality poor | Medium | High | Human evaluation, feedback loop, fine-tuning |
| Enterprise adoption slow | Medium | High | Focus on community first, iterate on enterprise |
| Scaling vector search | Low | Medium | Plan migration path to Pinecone/Weaviate |

---

## 10. Appendix

### 10.1 Glossary

- **MCP:** Model Context Protocol - protocol for model-tool integration
- **Server (MCP):** A tool/resource provider implementing MCP
- **Transport:** Communication method (stdio, SSE, WebSocket)
- **Capability:** A specific tool, resource, or prompt offered by a server
- **Embedding:** Vector representation of text for semantic search

### 10.2 References

- [MCP Specification](https://modelcontextprotocol.io)
- [Official MCP Registry](https://github.com/modelcontextprotocol/servers)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)

---

*Document Version: 1.0*
*Last Updated: 2026-03-01*
*Author: Eli5 Venture Studio - ARCHITECT Agent*
