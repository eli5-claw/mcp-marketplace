#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import axios from 'axios';
import { z } from 'zod';

const API_URL = process.env.MCP_MARKETPLACE_API_URL || 'http://localhost:3001/api/v1';
const API_KEY = process.env.MCP_MARKETPLACE_API_KEY;

const api = axios.create({
  baseURL: API_URL,
  headers: API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {},
});

// Validation schemas
const SearchServersSchema = z.object({
  query: z.string().describe('Natural language description of what you need'),
  requiredCapabilities: z.array(z.string()).optional().describe('Specific capabilities the server must have'),
  preferredTransport: z.enum(['stdio', 'sse', 'websocket']).optional(),
  minRating: z.number().min(1).max(5).optional(),
  limit: z.number().min(1).max(20).default(5),
});

const GetServerDetailsSchema = z.object({
  slug: z.string().describe('Server slug identifier'),
  includeReviews: z.boolean().default(false),
});

const CompareServersSchema = z.object({
  slugs: z.array(z.string()).min(2).max(5).describe('Server slugs to compare'),
});

const GetInstallationGuideSchema = z.object({
  slug: z.string(),
  runtime: z.enum(['node', 'python', 'docker']).optional(),
});

const server = new Server(
  {
    name: 'mcp-marketplace',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'search_servers',
        description: 'Search for MCP servers using natural language. Returns ranked servers with confidence scores and explanations.',
        inputSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'Natural language description of what you need (e.g., "I need to query PostgreSQL databases")',
            },
            requiredCapabilities: {
              type: 'array',
              items: { type: 'string' },
              description: 'Specific capabilities the server must have',
            },
            preferredTransport: {
              type: 'string',
              enum: ['stdio', 'sse', 'websocket'],
              description: 'Preferred transport protocol',
            },
            minRating: {
              type: 'number',
              minimum: 1,
              maximum: 5,
              description: 'Minimum rating (1-5)',
            },
            limit: {
              type: 'number',
              minimum: 1,
              maximum: 20,
              default: 5,
              description: 'Maximum number of results',
            },
          },
          required: ['query'],
        },
      },
      {
        name: 'get_server_details',
        description: 'Get detailed information about a specific MCP server including capabilities, configuration schema, and reviews.',
        inputSchema: {
          type: 'object',
          properties: {
            slug: {
              type: 'string',
              description: 'Server slug identifier (e.g., "postgres", "filesystem")',
            },
            includeReviews: {
              type: 'boolean',
              default: false,
              description: 'Include user reviews in the response',
            },
          },
          required: ['slug'],
        },
      },
      {
        name: 'compare_servers',
        description: 'Compare multiple MCP servers side by side. Useful when deciding between similar options.',
        inputSchema: {
          type: 'object',
          properties: {
            slugs: {
              type: 'array',
              items: { type: 'string' },
              minItems: 2,
              maxItems: 5,
              description: 'Server slugs to compare',
            },
          },
          required: ['slugs'],
        },
      },
      {
        name: 'get_installation_guide',
        description: 'Get step-by-step installation instructions for a server.',
        inputSchema: {
          type: 'object',
          properties: {
            slug: {
              type: 'string',
              description: 'Server slug',
            },
            runtime: {
              type: 'string',
              enum: ['node', 'python', 'docker'],
              description: 'Target runtime environment',
            },
          },
          required: ['slug'],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'search_servers': {
        const params = SearchServersSchema.parse(args);
        const response = await api.post('/search', {
          query: params.query,
          filters: {
            ...(params.preferredTransport && { transport: [params.preferredTransport] }),
            ...(params.minRating && { minRating: params.minRating }),
          },
          limit: params.limit,
        });

        const results = response.data.results.map((r: any) => ({
          rank: r.rank,
          name: r.server.name,
          slug: r.server.slug,
          description: r.server.description,
          installCommand: r.server.installCommand,
          confidence: `${Math.round(r.scores.confidence * 100)}%`,
          scores: r.scores,
          explanation: r.explanation,
          matchedCapabilities: r.matchedCapabilities,
        }));

        return {
          content: [
            {
              type: 'text',
              text: `Found ${results.length} server(s) matching your query:\n\n${results
                .map(
                  (r: any) =>
                    `${r.rank}. **${r.name}** (${r.confidence} confidence)\n` +
                    `   Slug: \`${r.slug}\`\n` +
                    `   Install: \`${r.installCommand}\`\n` +
                    `   ${r.explanation}\n` +
                    (r.matchedCapabilities.length
                      ? `   Matched capabilities: ${r.matchedCapabilities.join(', ')}\n`
                      : '')
                )
                .join('\n')}`,
            },
          ],
        };
      }

      case 'get_server_details': {
        const params = GetServerDetailsSchema.parse(args);
        const response = await api.get(`/servers/${params.slug}`);
        const server = response.data;

        const details = [
          `# ${server.name}`,
          '',
          server.description,
          '',
          `**Version:** ${server.version}`,
          `**Transport:** ${server.transport}`,
          `**Runtime:** ${server.runtime}`,
          `**Rating:** ${server.rating?.average || 0}/5 (${server.rating?.count || 0} reviews)`,
          '',
          '## Installation',
          '```bash',
          server.installCommand,
          '```',
          '',
          '## Capabilities',
          ...(server.capabilities || []).map(
            (cap: any) => `- **${cap.name}** (${cap.type}): ${cap.description}`
          ),
        ];

        if (params.includeReviews && server.reviews?.length > 0) {
          details.push('', '## Reviews');
          server.reviews.forEach((review: any) => {
            details.push(
              `**${review.title}** - ${review.rating}/5 stars`,
              review.content,
              ''
            );
          });
        }

        return {
          content: [
            {
              type: 'text',
              text: details.join('\n'),
            },
          ],
        };
      }

      case 'compare_servers': {
        const params = CompareServersSchema.parse(args);
        const servers = await Promise.all(
          params.slugs.map((slug) => api.get(`/servers/${slug}`).then((r) => r.data))
        );

        const comparison = [
          '# Server Comparison',
          '',
          '| Feature | ' + servers.map((s) => s.name).join(' | ') + ' |',
          '|---------|' + servers.map(() => '---------|').join(''),
          '| Rating | ' + servers.map((s) => `${s.rating?.average || 0}/5`).join(' | ') + ' |',
          '| Installs | ' + servers.map((s) => s.stats?.installCount || 0).join(' | ') + ' |',
          '| Transport | ' + servers.map((s) => s.transport).join(' | ') + ' |',
          '| Runtime | ' + servers.map((s) => s.runtime).join(' | ') + ' |',
          '',
          '## Capabilities',
          '',
          ...servers.map((s) => `### ${s.name}\n${(s.capabilities || [])
            .map((cap: any) => `- ${cap.name}: ${cap.description}`)
            .join('\n')}`),
        ];

        return {
          content: [
            {
              type: 'text',
              text: comparison.join('\n'),
            },
          ],
        };
      }

      case 'get_installation_guide': {
        const params = GetInstallationGuideSchema.parse(args);
        const response = await api.get(`/servers/${params.slug}`);
        const server = response.data;

        const guide = [
          `# Installation Guide: ${server.name}`,
          '',
          '## Quick Install',
          '```bash',
          server.installCommand,
          '```',
          '',
          '## Prerequisites',
          `- ${server.runtime === 'node' ? 'Node.js 18+' : server.runtime === 'python' ? 'Python 3.9+' : 'Docker'}`,
          '',
          '## Configuration',
          'Add to your MCP settings file (e.g., `claude_desktop_config.json`):',
          '',
          '```json',
          JSON.stringify(
            {
              mcpServers: {
                [server.slug]: {
                  command: server.installCommand.split(' ')[0],
                  args: server.installCommand.split(' ').slice(1),
                },
              },
            },
            null,
            2
          ),
          '```',
        ];

        return {
          content: [
            {
              type: 'text',
              text: guide.join('\n'),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: any) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error.message || 'Unknown error'}`,
        },
      ],
      isError: true,
    };
  }
});

// List available resources
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: 'marketplace://servers/catalog',
        name: 'Full Server Catalog',
        mimeType: 'application/json',
        description: 'Complete list of all available MCP servers',
      },
      {
        uri: 'marketplace://servers/categories',
        name: 'Server Categories',
        mimeType: 'application/json',
        description: 'Available server categories and counts',
      },
      {
        uri: 'marketplace://servers/trending',
        name: 'Trending Servers',
        mimeType: 'application/json',
        description: 'Most popular servers this week',
      },
    ],
  };
});

// Read resource
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  try {
    switch (uri) {
      case 'marketplace://servers/catalog': {
        const response = await api.get('/servers?perPage=100');
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(response.data.data, null, 2),
            },
          ],
        };
      }

      case 'marketplace://servers/categories': {
        const response = await api.get('/servers/categories');
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case 'marketplace://servers/trending': {
        const response = await api.get('/servers/trending?limit=10');
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown resource: ${uri}`);
    }
  } catch (error: any) {
    throw new Error(`Failed to read resource: ${error.message}`);
  }
});

// List available prompts
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [
      {
        name: 'server_recommendation',
        description: 'Get personalized server recommendations based on use case',
        arguments: [
          {
            name: 'use_case',
            description: 'Describe what you are trying to accomplish',
            required: true,
          },
          {
            name: 'experience_level',
            description: 'beginner, intermediate, or advanced',
            required: false,
          },
        ],
      },
    ],
  };
});

// Get prompt
server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'server_recommendation') {
    const useCase = args?.use_case || '';
    const experienceLevel = args?.experience_level || 'intermediate';

    return {
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `I need help finding MCP servers for my use case. Here's what I'm trying to do:\n\n${useCase}\n\nMy experience level is: ${experienceLevel}\n\nPlease search for relevant servers and explain which ones would be best for my needs.`,
          },
        },
      ],
    };
  }

  throw new Error(`Unknown prompt: ${name}`);
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('MCP Marketplace Gateway running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
