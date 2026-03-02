import { Injectable, Inject } from '@nestjs/common';
import { PrismaClient } from '@mcp-marketplace/database';
import { SearchRequestDto } from './search.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class SemanticSearchService {
  constructor(@Inject('PRISMA') private prisma: PrismaClient) {}

  async semanticSearch(dto: SearchRequestDto) {
    const { query, filters, limit = 5 } = dto;

    // Generate embedding for the query (in production, use an embedding model)
    // For now, we'll use the existing keyword-based search with pgvector fallback
    const queryEmbedding = await this.generateEmbedding(query);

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

    // Try vector similarity search first
    let servers: any[] = [];
    let useVectorSearch = false;

    try {
      // Use raw query for pgvector similarity search
      const vectorResults = await this.prisma.$queryRaw`
        SELECT 
          id, slug, name, description, "shortDescription", 
          "installCommand", categories, capabilities, 
          rating, stats, transport, runtime,
          embedding <=> ${queryEmbedding}::vector as distance
        FROM servers
        WHERE status = 'APPROVED'
        ${filters?.categories?.length ? 
          this.prisma.$queryRaw`AND categories && ARRAY[${filters.categories.join(',')}]::text[]` : 
          this.prisma.$queryRaw``}
        ORDER BY embedding <=> ${queryEmbedding}::vector
        LIMIT ${limit * 2}
      `;
      
      if (Array.isArray(vectorResults) && vectorResults.length > 0) {
        servers = vectorResults;
        useVectorSearch = true;
      }
    } catch (error) {
      // Vector search failed, fall back to regular search
      console.log('Vector search not available, using fallback:', error.message);
    }

    // Fallback to regular search if vector search didn't work
    if (!useVectorSearch) {
      servers = await this.prisma.mCPServer.findMany({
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
    }

    // Calculate scores for each server
    const scoredResults = servers.map((server: any) => {
      const relevance = useVectorSearch 
        ? this.vectorToRelevance(server.distance)
        : this.calculateKeywordRelevance(query, server);
      const quality = this.calculateQuality(server);
      const popularity = this.calculatePopularity(server);
      
      // Confidence formula from spec
      const confidence = (
        relevance * 0.4 +
        quality * 0.3 +
        popularity * 0.2 +
        0.1 // verification boost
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
        _confidence: confidence,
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
      searchMethod: useVectorSearch ? 'semantic' : 'keyword',
    };
  }

  private async generateEmbedding(text: string): Promise<string> {
    // In production, this would call an embedding service (OpenAI, HuggingFace, etc.)
    // For now, return a zero vector as placeholder
    // The actual implementation would be:
    // const response = await fetch('https://api.openai.com/v1/embeddings', {...})
    // return response.data[0].embedding;
    
    // Return a 384-dimensional zero vector (for pgvector compatibility)
    const dimensions = 384;
    const embedding = new Array(dimensions).fill(0);
    
    // Create a simple hash-based embedding for demo purposes
    // This is NOT a real embedding, just for demonstration
    const words = text.toLowerCase().split(/\s+/);
    words.forEach((word, i) => {
      const hash = word.split('').reduce((acc, char) => {
        return ((acc << 5) - acc) + char.charCodeAt(0);
      }, 0);
      embedding[Math.abs(hash) % dimensions] = (hash % 100) / 100;
    });
    
    return `[${embedding.join(',')}]`;
  }

  private vectorToRelevance(distance: number): number {
    // Convert cosine distance to relevance score (0-1)
    // Lower distance = higher relevance
    return Math.max(0, Math.min(1, 1 - (distance / 2)));
  }

  private calculateKeywordRelevance(query: string, server: any): number {
    const queryLower = query.toLowerCase();
    const queryWords = queryLower.split(/\s+/);
    
    const textToMatch = [
      server.name,
      server.description,
      server.shortDescription,
      ...server.categories,
      ...(server.capabilities || []).map((c: any) => `${c.name} ${c.description}`),
    ].join(' ').toLowerCase();

    // Simple keyword matching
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
