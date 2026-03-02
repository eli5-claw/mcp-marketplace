import { Injectable, Inject, Logger } from '@nestjs/common';
import { PrismaClient } from '@mcp-marketplace/database';
import { ConfigService } from '@nestjs/config';

interface GitHubRepo {
  name: string;
  full_name: string;
  description: string;
  html_url: string;
  stargazers_count: number;
  topics: string[];
}

interface MCPManifest {
  name: string;
  description: string;
  version: string;
  transport: string;
  runtime: string;
  capabilities: Array<{
    type: string;
    name: string;
    description: string;
  }>;
}

@Injectable()
export class RegistrySyncService {
  private readonly logger = new Logger(RegistrySyncService.name);
  private readonly githubToken: string;
  private readonly registryUrl = 'https://api.github.com/repos/modelcontextprotocol/servers';

  constructor(
    @Inject('PRISMA') private prisma: PrismaClient,
    private config: ConfigService,
  ) {
    this.githubToken = this.config.get('GITHUB_TOKEN') || '';
  }

  async syncRegistry(): Promise<{
    added: number;
    updated: number;
    errors: number;
  }> {
    this.logger.log('Starting registry sync...');
    
    const stats = { added: 0, updated: 0, errors: 0 };

    try {
      // Fetch official MCP servers from GitHub
      const servers = await this.fetchOfficialServers();
      
      for (const server of servers) {
        try {
          const result = await this.syncServer(server);
          if (result === 'added') stats.added++;
          if (result === 'updated') stats.updated++;
        } catch (error) {
          this.logger.error(`Failed to sync server ${server.name}:`, error.message);
          stats.errors++;
        }
      }

      this.logger.log(`Registry sync complete: ${stats.added} added, ${stats.updated} updated, ${stats.errors} errors`);
      return stats;
    } catch (error) {
      this.logger.error('Registry sync failed:', error.message);
      throw error;
    }
  }

  private async fetchOfficialServers(): Promise<Array<{
    name: string;
    description: string;
    repositoryUrl: string;
    registryUrl: string;
    categories: string[];
    stargazersCount: number;
  }>> {
    // Fetch the official servers list from GitHub
    const response = await fetch(`${this.registryUrl}/contents/src`, {
      headers: this.githubToken ? {
        'Authorization': `Bearer ${this.githubToken}`,
        'Accept': 'application/vnd.github.v3+json',
      } : {
        'Accept': 'application/vnd.github.v3+json',
      },
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const contents = await response.json() as Array<{ name: string; type: string }>;
    
    // Filter for server directories
    const serverDirs = contents.filter(item => 
      item.type === 'dir' && 
      !item.name.startsWith('.') &&
      item.name !== 'node_modules'
    );

    const servers = [];
    
    for (const dir of serverDirs.slice(0, 20)) { // Limit to first 20 for rate limiting
      try {
        // Fetch README for description
        const readmeResponse = await fetch(
          `${this.registryUrl}/contents/src/${dir.name}/README.md`,
          {
            headers: this.githubToken ? {
              'Authorization': `Bearer ${this.githubToken}`,
              'Accept': 'application/vnd.github.v3+json',
            } : {
              'Accept': 'application/vnd.github.v3+json',
            },
          }
        );

        let description = `MCP server for ${dir.name}`;
        if (readmeResponse.ok) {
          const readme = await readmeResponse.json() as { content: string };
          const content = Buffer.from(readme.content, 'base64').toString('utf-8');
          // Extract first paragraph as description
          const match = content.match(/^#.*?\n\n(.+?)(?:\n\n|$)/s);
          if (match) {
            description = match[1].trim().slice(0, 280);
          }
        }

        // Fetch package.json for metadata
        const packageResponse = await fetch(
          `${this.registryUrl}/contents/src/${dir.name}/package.json`,
          {
            headers: this.githubToken ? {
              'Authorization': `Bearer ${this.githubToken}`,
              'Accept': 'application/vnd.github.v3+json',
            } : {
              'Accept': 'application/vnd.github.v3+json',
            },
          }
        );

        let categories = [this.inferCategory(dir.name)];
        if (packageResponse.ok) {
          const pkg = await packageResponse.json() as { content: string };
          const pkgContent = JSON.parse(Buffer.from(pkg.content, 'base64').toString('utf-8'));
          if (pkgContent.keywords) {
            categories = [...new Set([...categories, ...pkgContent.keywords])].slice(0, 5);
          }
        }

        servers.push({
          name: dir.name,
          description,
          repositoryUrl: `https://github.com/modelcontextprotocol/servers/tree/main/src/${dir.name}`,
          registryUrl: `https://github.com/modelcontextprotocol/servers`,
          categories,
          stargazersCount: 0, // Would need separate API call
        });
      } catch (error) {
        this.logger.warn(`Failed to fetch details for ${dir.name}:`, error.message);
      }
    }

    return servers;
  }

  private async syncServer(server: {
    name: string;
    description: string;
    repositoryUrl: string;
    registryUrl: string;
    categories: string[];
  }): Promise<'added' | 'updated' | 'skipped'> {
    const slug = server.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    // Check if server already exists
    const existing = await this.prisma.mCPServer.findUnique({
      where: { slug },
    });

    const serverData = {
      slug,
      name: this.formatName(server.name),
      description: server.description,
      shortDescription: server.description.slice(0, 280),
      source: 'REGISTRY' as const,
      registryUrl: server.registryUrl,
      repositoryUrl: server.repositoryUrl,
      transport: 'STDIO' as const,
      runtime: 'NODE' as const,
      mcpVersion: '1.0.0',
      packageName: `@modelcontextprotocol/server-${server.name}`,
      installCommand: `npx @modelcontextprotocol/server-${server.name}`,
      categories: server.categories,
      capabilities: [],
      status: 'APPROVED' as const,
      version: '1.0.0',
      configurationSchema: {},
      stats: {
        downloadCount: 0,
        installCount: 0,
        viewCount: 0,
        lastWeekDownloads: 0,
      },
      rating: {
        average: 0,
        count: 0,
        breakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      },
    };

    if (existing) {
      // Update existing server
      await this.prisma.mCPServer.update({
        where: { id: existing.id },
        data: {
          description: serverData.description,
          shortDescription: serverData.shortDescription,
          categories: serverData.categories,
          updatedAt: new Date(),
        },
      });
      return 'updated';
    } else {
      // Create new server
      // Find or create a system user for registry servers
      let systemUser = await this.prisma.user.findFirst({
        where: { email: 'system@registry.local' },
      });

      if (!systemUser) {
        systemUser = await this.prisma.user.create({
          data: {
            email: 'system@registry.local',
            name: 'Registry Sync',
            role: 'ADMIN',
          },
        });
      }

      await this.prisma.mCPServer.create({
        data: {
          ...serverData,
          ownerId: systemUser.id,
        },
      });
      return 'added';
    }
  }

  private inferCategory(name: string): string {
    const categoryMap: Record<string, string> = {
      'postgres': 'database',
      'sqlite': 'database',
      'mysql': 'database',
      'redis': 'database',
      'mongodb': 'database',
      'github': 'version-control',
      'git': 'version-control',
      'slack': 'communication',
      'discord': 'communication',
      'email': 'communication',
      'filesystem': 'storage',
      's3': 'storage',
      'gdrive': 'storage',
      'fetch': 'http',
      'http': 'http',
      'brave-search': 'search',
      'search': 'search',
      'puppeteer': 'browser',
      'playwright': 'browser',
    };

    return categoryMap[name.toLowerCase()] || 'utility';
  }

  private formatName(name: string): string {
    return name
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}
