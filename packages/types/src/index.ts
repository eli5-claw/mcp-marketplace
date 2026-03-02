// Shared types placeholder
export interface MCPServer {
  id: string;
  slug: string;
  name: string;
  description: string;
  shortDescription?: string;
  transport: string;
  runtime: string;
  categories: string[];
  capabilities: ServerCapability[];
  rating: ServerRating;
  stats: ServerStats;
  installCommand: string;
}

export interface ServerCapability {
  type: 'resource' | 'tool' | 'prompt';
  name: string;
  description: string;
  parameters?: Record<string, any>;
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

export interface ServerStats {
  downloadCount: number;
  installCount: number;
  viewCount: number;
  lastWeekDownloads: number;
}

export interface SearchResult {
  server: MCPServer;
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
