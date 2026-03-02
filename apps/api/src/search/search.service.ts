import { Injectable, Inject } from '@nestjs/common';
import { PrismaClient } from '@mcp-marketplace/database';
import { SearchRequestDto } from './search.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class SearchService {
  constructor(@Inject('PRISMA') private prisma: PrismaClient) {}

  async search(dto: SearchRequestDto) {
    const { query, filters, limit = 5 } = dto;

    // Build where clause
    const where: any = {
      status: 'APPROVED',
    };

    if (filters?.categories?.length) {
      where.categories = {
        hasSome: filters.categories,
      };
    }

    if (filters?.runtime?.length) {
      where.runtime = {
        in: filters.runtime.map(r => r.toUpperCase()),
      };
    }

    if (filters?.transport?.length) {
      where.transport = {
        in: filters.transport.map(t => t.toUpperCase()),
      };
    }

    if (filters?.minRating) {
      where.rating = {
        path: ['average'],
        gte: filters.minRating,
      };
    }

    if (filters?.organizationId) {
      where.organizationId = filters.organizationId;
    }

    // Get all matching servers
    const servers = await this.prisma.mCPServer.findMany({
      where,
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        shortDescription: true,
        installCommand: true,
        categories: true,
        capabilities: true,
        rating: true,
        stats: true,
        transport: true,
        runtime: true,
      },
    });

    // Calculate scores for each server
    const scoredResults = servers.map((server) => {
      const relevance = this.calculateRelevance(query, server);
      const quality = this.calculateQuality(server);
      const popularity = this.calculatePopularity(server);
      
      // Confidence formula from spec
      const confidence = (
        relevance * 0.4 +
        quality * 0.3 +
        popularity * 0.2 +
        0.1 // verification boost (all are verified in this demo)
      );

      const matchedCapabilities = this.findMatchedCapabilities(query, server);

      return {
        server: {
          id: server.id,
          slug: server.slug,
          name: server.name,
          description: server.shortDescription || server.description,
          installCommand: server.installCommand,
        },
        scores: {
          relevance: Math.round(relevance * 100) / 100,
          quality: Math.round(quality * 100) / 100,
          popularity: Math.round(popularity * 100) / 100,
          confidence: Math.round(confidence * 100) / 100,
        },
        explanation: this.generateExplanation(query, server, matchedCapabilities),
        matchedCapabilities,
        _confidence: confidence, // for sorting
      };
    });

    // Sort by confidence and take top results
    const sortedResults = scoredResults
      .sort((a, b) => b._confidence - a._confidence)
      .slice(0, limit)
      .map((r, index) => ({
        server: r.server,
        rank: index + 1,
        scores: r.scores,
        explanation: r.explanation,
        matchedCapabilities: r.matchedCapabilities,
      }));

    return {
      queryId: randomUUID(),
      results: sortedResults,
      totalResults: servers.length,
    };
  }

  private calculateRelevance(query: string, server: any): number {
    const queryLower = query.toLowerCase();
    const queryWords = queryLower.split(/\s+/);
    
    const textToMatch = [
      server.name,
      server.description,
      server.shortDescription,
      ...server.categories,
      ...(server.capabilities || []).map((c: any) => `${c.name} ${c.description}`),
    ].join(' ').toLowerCase();

    // Simple keyword matching (in production, use embeddings)
    let matches = 0;
    for (const word of queryWords) {
      if (textToMatch.includes(word)) {
        matches++;
      }
    }

    // Check for exact phrase match
    if (textToMatch.includes(queryLower)) {
      matches += 2;
    }

    // Category match bonus
    const categoryMatches = server.categories.filter((cat: string) =>
      queryWords.some((word: string) => cat.toLowerCase().includes(word))
    ).length;
    matches += categoryMatches * 0.5;

    return Math.min(matches / Math.max(queryWords.length * 0.5, 1), 1);
  }

  private calculateQuality(server: any): number {
    const rating = server.rating as any;
    if (!rating || rating.count === 0) {
      return 0.5; // Neutral score for unrated servers
    }
    return rating.average / 5;
  }

  private calculatePopularity(server: any): number {
    const stats = server.stats as any;
    if (!stats || stats.installCount === 0) {
      return 0.3;
    }
    // Log scale for popularity
    const maxInstalls = 50000; // Reference max
    return Math.min(Math.log(stats.installCount + 1) / Math.log(maxInstalls), 1);
  }

  private findMatchedCapabilities(query: string, server: any): string[] {
    const queryLower = query.toLowerCase();
    const capabilities = server.capabilities || [];
    
    return capabilities
      .filter((cap: any) => {
        const capText = `${cap.name} ${cap.description}`.toLowerCase();
        return queryLower.split(/\s+/).some((word: string) =>
          capText.includes(word)
        );
      })
      .map((cap: any) => cap.name);
  }

  private generateExplanation(
    query: string,
    server: any,
    matchedCapabilities: string[],
  ): string {
    const parts: string[] = [];
    
    parts.push(`${server.name} provides ${server.categories.join(', ')} capabilities.`);
    
    if (matchedCapabilities.length > 0) {
      parts.push(`It offers tools for: ${matchedCapabilities.join(', ')}.`);
    }

    const rating = server.rating as any;
    if (rating && rating.count > 0) {
      parts.push(`Rated ${rating.average}/5 by ${rating.count} users.`);
    }

    const stats = server.stats as any;
    if (stats && stats.installCount > 1000) {
      parts.push(`Widely adopted with ${stats.installCount.toLocaleString()} installs.`);
    }

    return parts.join(' ');
  }
}
