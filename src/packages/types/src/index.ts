export interface ServerCapability {
  type: 'resource' | 'tool' | 'prompt';
  name: string;
  description: string;
  parameters?: Record<string, unknown>;
}

export interface ServerStats {
  downloadCount: number;
  installCount: number;
  viewCount: number;
  lastWeekDownloads: number;
}

export interface ServerRating {
  average: number;
  count: number;
  breakdown: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export interface MCPServer {
  id: string;
  slug: string;
  name: string;
  description: string;
  shortDescription?: string;
  source: 'registry' | 'community' | 'enterprise';
  registryUrl?: string;
  repositoryUrl: string;
  homepageUrl?: string;
  transport: 'stdio' | 'sse' | 'websocket';
  runtime: 'node' | 'python' | 'docker' | 'binary';
  mcpVersion: string;
  packageName?: string;
  installCommand: string;
  configurationSchema: Record<string, unknown>;
  categories: string[];
  capabilities: ServerCapability[];
  stats: ServerStats;
  rating: ServerRating;
  ownerId: string;
  organizationId?: string;
  status: 'pending' | 'approved' | 'rejected' | 'deprecated';
  publishedAt: Date;
  updatedAt: Date;
  version: string;
}

export interface Review {
  id: string;
  serverId: string;
  authorId: string;
  rating: number;
  title: string;
  content: string;
  categories: {
    documentation: number;
    reliability: number;
    easeOfUse: number;
    performance: number;
  };
  verified: boolean;
  versionTested?: string;
  helpfulCount: number;
  status: 'pending' | 'approved' | 'flagged' | 'removed';
  moderationNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  role: 'user' | 'admin';
  emailVerified?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Organization {
  id: string;
  slug: string;
  name: string;
  settings: OrganizationSettings;
  plan: 'free' | 'pro' | 'enterprise';
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  createdAt: Date;
}

export interface OrganizationSettings {
  privateRegistry?: boolean;
  requireApproval?: boolean;
  allowedSources?: ('registry' | 'community' | 'custom')[];
  complianceRules?: ComplianceRule[];
}

export interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  check: 'security_scan' | 'license_check' | 'code_quality';
  config?: Record<string, unknown>;
}

export interface OrgMember {
  organizationId: string;
  userId: string;
  role: 'owner' | 'admin' | 'curator' | 'member';
  joinedAt: Date;
}

export interface SearchFilters {
  categories?: string[];
  runtime?: string[];
  transport?: string[];
  minRating?: number;
  verifiedOnly?: boolean;
  organizationId?: string;
}

export interface SearchResult {
  serverId: string;
  rank: number;
  scores: {
    relevance: number;
    quality: number;
    popularity: number;
    confidence: number;
  };
  explanation: string;
  matchedCapabilities: string[];
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateServerInput {
  name: string;
  description: string;
  shortDescription?: string;
  repositoryUrl: string;
  homepageUrl?: string;
  transport: 'stdio' | 'sse' | 'websocket';
  runtime: 'node' | 'python' | 'docker' | 'binary';
  categories: string[];
  capabilities: ServerCapability[];
  installCommand?: string;
  packageName?: string;
  configurationSchema?: Record<string, unknown>;
}

export interface CreateReviewInput {
  rating: number;
  title: string;
  content: string;
  categories?: {
    documentation?: number;
    reliability?: number;
    easeOfUse?: number;
    performance?: number;
  };
  versionTested?: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}
