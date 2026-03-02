import { prisma, ServerSource, Transport, Runtime, ServerStatus } from '../src';

const sampleServers = [
  {
    slug: 'filesystem',
    name: 'Filesystem MCP Server',
    description: 'Secure file operations with configurable access controls. This server provides tools for reading, writing, listing, and searching files within allowed directories.',
    shortDescription: 'Secure file operations with configurable access controls',
    source: ServerSource.REGISTRY,
    registryUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem',
    repositoryUrl: 'https://github.com/modelcontextprotocol/servers',
    transport: Transport.STDIO,
    runtime: Runtime.NODE,
    mcpVersion: '1.0',
    packageName: '@modelcontextprotocol/server-filesystem',
    installCommand: 'npx @modelcontextprotocol/server-filesystem /path/to/allowed/dir',
    categories: ['filesystem', 'storage', 'utilities'],
    capabilities: [
      { type: 'tool', name: 'read_file', description: 'Read contents of a file' },
      { type: 'tool', name: 'write_file', description: 'Write contents to a file' },
      { type: 'tool', name: 'list_directory', description: 'List contents of a directory' },
      { type: 'tool', name: 'search_files', description: 'Search for files by pattern' },
    ],
    stats: { downloadCount: 15000, installCount: 8500, viewCount: 25000, lastWeekDownloads: 1200 },
    rating: { average: 4.7, count: 342, breakdown: { 1: 5, 2: 8, 3: 25, 4: 102, 5: 202 } },
    status: ServerStatus.APPROVED,
    version: '1.0.0',
  },
  {
    slug: 'postgres',
    name: 'PostgreSQL MCP Server',
    description: 'Query PostgreSQL databases via MCP. Execute SQL queries, explore schemas, and manage database connections securely.',
    shortDescription: 'Query PostgreSQL databases via MCP',
    source: ServerSource.REGISTRY,
    registryUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/postgres',
    repositoryUrl: 'https://github.com/modelcontextprotocol/servers',
    transport: Transport.STDIO,
    runtime: Runtime.NODE,
    mcpVersion: '1.0',
    packageName: '@modelcontextprotocol/server-postgres',
    installCommand: 'npx @modelcontextprotocol/server-postgres postgresql://user:pass@host/db',
    categories: ['database', 'sql', 'postgresql'],
    capabilities: [
      { type: 'tool', name: 'query', description: 'Execute SQL queries' },
      { type: 'tool', name: 'schema', description: 'Explore database schema' },
      { type: 'resource', name: 'tables', description: 'List available tables' },
    ],
    stats: { downloadCount: 12000, installCount: 6800, viewCount: 18000, lastWeekDownloads: 950 },
    rating: { average: 4.8, count: 215, breakdown: { 1: 2, 2: 3, 3: 15, 4: 52, 5: 143 } },
    status: ServerStatus.APPROVED,
    version: '1.0.0',
  },
  {
    slug: 'github',
    name: 'GitHub MCP Server',
    description: 'Interact with GitHub repositories, issues, pull requests, and more. Full GitHub API integration with MCP protocol.',
    shortDescription: 'GitHub integration for repositories, issues, and PRs',
    source: ServerSource.REGISTRY,
    registryUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/github',
    repositoryUrl: 'https://github.com/modelcontextprotocol/servers',
    transport: Transport.STDIO,
    runtime: Runtime.NODE,
    mcpVersion: '1.0',
    packageName: '@modelcontextprotocol/server-github',
    installCommand: 'npx @modelcontextprotocol/server-github',
    categories: ['github', 'git', 'version-control', 'api'],
    capabilities: [
      { type: 'tool', name: 'create_issue', description: 'Create a new issue' },
      { type: 'tool', name: 'create_pull_request', description: 'Create a pull request' },
      { type: 'tool', name: 'search_code', description: 'Search code in repositories' },
      { type: 'tool', name: 'get_file_contents', description: 'Get file contents from a repo' },
    ],
    stats: { downloadCount: 22000, installCount: 12000, viewCount: 35000, lastWeekDownloads: 2100 },
    rating: { average: 4.6, count: 428, breakdown: { 1: 8, 2: 12, 3: 35, 4: 125, 5: 248 } },
    status: ServerStatus.APPROVED,
    version: '1.0.0',
  },
  {
    slug: 'slack',
    name: 'Slack MCP Server',
    description: 'Send and receive Slack messages, manage channels, and interact with workspaces through MCP.',
    shortDescription: 'Slack integration for messaging and channel management',
    source: ServerSource.REGISTRY,
    registryUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/slack',
    repositoryUrl: 'https://github.com/modelcontextprotocol/servers',
    transport: Transport.STDIO,
    runtime: Runtime.NODE,
    mcpVersion: '1.0',
    packageName: '@modelcontextprotocol/server-slack',
    installCommand: 'npx @modelcontextprotocol/server-slack',
    categories: ['slack', 'messaging', 'communication', 'api'],
    capabilities: [
      { type: 'tool', name: 'send_message', description: 'Send a message to a channel' },
      { type: 'tool', name: 'list_channels', description: 'List available channels' },
      { type: 'tool', name: 'get_channel_history', description: 'Get message history' },
    ],
    stats: { downloadCount: 8500, installCount: 4200, viewCount: 12000, lastWeekDownloads: 580 },
    rating: { average: 4.5, count: 156, breakdown: { 1: 3, 2: 5, 3: 18, 4: 45, 5: 85 } },
    status: ServerStatus.APPROVED,
    version: '1.0.0',
  },
  {
    slug: 'fetch',
    name: 'Fetch MCP Server',
    description: 'Make HTTP requests to any API endpoint. Supports GET, POST, PUT, DELETE and custom headers.',
    shortDescription: 'Universal HTTP client for API interactions',
    source: ServerSource.REGISTRY,
    registryUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/fetch',
    repositoryUrl: 'https://github.com/modelcontextprotocol/servers',
    transport: Transport.STDIO,
    runtime: Runtime.NODE,
    mcpVersion: '1.0',
    packageName: '@modelcontextprotocol/server-fetch',
    installCommand: 'npx @modelcontextprotocol/server-fetch',
    categories: ['http', 'api', 'network', 'utilities'],
    capabilities: [
      { type: 'tool', name: 'fetch', description: 'Make HTTP requests' },
    ],
    stats: { downloadCount: 18000, installCount: 9500, viewCount: 28000, lastWeekDownloads: 1500 },
    rating: { average: 4.4, count: 298, breakdown: { 1: 6, 2: 12, 3: 38, 4: 98, 5: 144 } },
    status: ServerStatus.APPROVED,
    version: '1.0.0',
  },
  {
    slug: 'brave-search',
    name: 'Brave Search MCP Server',
    description: 'Web search capabilities using Brave Search API. Get search results with snippets and URLs.',
    shortDescription: 'Web search via Brave Search API',
    source: ServerSource.REGISTRY,
    registryUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/brave-search',
    repositoryUrl: 'https://github.com/modelcontextprotocol/servers',
    transport: Transport.STDIO,
    runtime: Runtime.NODE,
    mcpVersion: '1.0',
    packageName: '@modelcontextprotocol/server-brave-search',
    installCommand: 'npx @modelcontextprotocol/server-brave-search',
    categories: ['search', 'web', 'api'],
    capabilities: [
      { type: 'tool', name: 'search', description: 'Perform web search' },
    ],
    stats: { downloadCount: 9500, installCount: 5100, viewCount: 15000, lastWeekDownloads: 720 },
    rating: { average: 4.6, count: 178, breakdown: { 1: 2, 2: 4, 3: 18, 4: 52, 5: 102 } },
    status: ServerStatus.APPROVED,
    version: '1.0.0',
  },
  {
    slug: 'sqlite',
    name: 'SQLite MCP Server',
    description: 'Interact with SQLite databases. Execute queries, explore schemas, and manage local database files.',
    shortDescription: 'SQLite database operations',
    source: ServerSource.REGISTRY,
    registryUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/sqlite',
    repositoryUrl: 'https://github.com/modelcontextprotocol/servers',
    transport: Transport.STDIO,
    runtime: Runtime.NODE,
    mcpVersion: '1.0',
    packageName: '@modelcontextprotocol/server-sqlite',
    installCommand: 'npx @modelcontextprotocol/server-sqlite /path/to/database.db',
    categories: ['database', 'sql', 'sqlite'],
    capabilities: [
      { type: 'tool', name: 'query', description: 'Execute SQL queries' },
      { type: 'tool', name: 'schema', description: 'Get database schema' },
    ],
    stats: { downloadCount: 7200, installCount: 3800, viewCount: 9800, lastWeekDownloads: 450 },
    rating: { average: 4.5, count: 124, breakdown: { 1: 2, 2: 3, 3: 12, 4: 38, 5: 69 } },
    status: ServerStatus.APPROVED,
    version: '1.0.0',
  },
  {
    slug: 'google-drive',
    name: 'Google Drive MCP Server',
    description: 'Access and manage Google Drive files. List, read, and search files in your Google Drive.',
    shortDescription: 'Google Drive file access and management',
    source: ServerSource.REGISTRY,
    registryUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/gdrive',
    repositoryUrl: 'https://github.com/modelcontextprotocol/servers',
    transport: Transport.STDIO,
    runtime: Runtime.NODE,
    mcpVersion: '1.0',
    packageName: '@modelcontextprotocol/server-gdrive',
    installCommand: 'npx @modelcontextprotocol/server-gdrive',
    categories: ['google', 'drive', 'storage', 'cloud'],
    capabilities: [
      { type: 'tool', name: 'list_files', description: 'List files in Drive' },
      { type: 'tool', name: 'read_file', description: 'Read file contents' },
      { type: 'tool', name: 'search_files', description: 'Search for files' },
    ],
    stats: { downloadCount: 6800, installCount: 3200, viewCount: 9500, lastWeekDownloads: 380 },
    rating: { average: 4.3, count: 98, breakdown: { 1: 2, 2: 5, 3: 12, 4: 32, 5: 47 } },
    status: ServerStatus.APPROVED,
    version: '1.0.0',
  },
  {
    slug: 'puppeteer',
    name: 'Puppeteer MCP Server',
    description: 'Web scraping and browser automation using Puppeteer. Navigate pages, extract data, and take screenshots.',
    shortDescription: 'Browser automation and web scraping',
    source: ServerSource.REGISTRY,
    registryUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/puppeteer',
    repositoryUrl: 'https://github.com/modelcontextprotocol/servers',
    transport: Transport.STDIO,
    runtime: Runtime.NODE,
    mcpVersion: '1.0',
    packageName: '@modelcontextprotocol/server-puppeteer',
    installCommand: 'npx @modelcontextprotocol/server-puppeteer',
    categories: ['browser', 'automation', 'scraping', 'web'],
    capabilities: [
      { type: 'tool', name: 'navigate', description: 'Navigate to a URL' },
      { type: 'tool', name: 'screenshot', description: 'Take a screenshot' },
      { type: 'tool', name: 'evaluate', description: 'Evaluate JavaScript' },
    ],
    stats: { downloadCount: 11000, installCount: 5800, viewCount: 16500, lastWeekDownloads: 890 },
    rating: { average: 4.7, count: 234, breakdown: { 1: 2, 2: 3, 3: 15, 4: 52, 5: 162 } },
    status: ServerStatus.APPROVED,
    version: '1.0.0',
  },
  {
    slug: 'redis',
    name: 'Redis MCP Server',
    description: 'Interact with Redis databases. Execute commands, manage keys, and work with Redis data structures.',
    shortDescription: 'Redis database operations',
    source: ServerSource.REGISTRY,
    registryUrl: 'https://github.com/modelcontextprotocol/servers/tree/main/src/redis',
    repositoryUrl: 'https://github.com/modelcontextprotocol/servers',
    transport: Transport.STDIO,
    runtime: Runtime.NODE,
    mcpVersion: '1.0',
    packageName: '@modelcontextprotocol/server-redis',
    installCommand: 'npx @modelcontextprotocol/server-redis redis://localhost:6379',
    categories: ['redis', 'database', 'cache', 'nosql'],
    capabilities: [
      { type: 'tool', name: 'command', description: 'Execute Redis commands' },
      { type: 'tool', name: 'get', description: 'Get a key value' },
      { type: 'tool', name: 'set', description: 'Set a key value' },
    ],
    stats: { downloadCount: 6200, installCount: 3100, viewCount: 8900, lastWeekDownloads: 340 },
    rating: { average: 4.4, count: 87, breakdown: { 1: 1, 2: 2, 3: 10, 4: 28, 5: 46 } },
    status: ServerStatus.APPROVED,
    version: '1.0.0',
  },
];

async function main() {
  console.log('Seeding database...');

  // Create a default admin user
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@mcp-marketplace.local' },
    update: {},
    create: {
      email: 'admin@mcp-marketplace.local',
      name: 'Admin User',
      role: 'ADMIN',
    },
  });

  console.log('Created admin user:', adminUser.id);

  // Create sample organization
  const org = await prisma.organization.upsert({
    where: { slug: 'eli5-studio' },
    update: {},
    create: {
      slug: 'eli5-studio',
      name: 'Eli5 Studio',
      plan: 'ENTERPRISE',
    },
  });

  console.log('Created organization:', org.id);

  // Add admin to organization
  await prisma.orgMember.upsert({
    where: {
      organizationId_userId: {
        organizationId: org.id,
        userId: adminUser.id,
      },
    },
    update: {},
    create: {
      organizationId: org.id,
      userId: adminUser.id,
      role: 'OWNER',
    },
  });

  // Create servers
  for (const server of sampleServers) {
    await prisma.mCPServer.upsert({
      where: { slug: server.slug },
      update: {},
      create: {
        ...server,
        ownerId: adminUser.id,
        configurationSchema: {},
      },
    });
    console.log('Created server:', server.slug);
  }

  // Create some reviews
  const reviews = [
    {
      serverSlug: 'filesystem',
      rating: 5,
      title: 'Essential for file operations',
      content: 'This server is a must-have for any agent that needs to work with files. The access controls are well-designed.',
      categories: { documentation: 5, reliability: 5, easeOfUse: 4, performance: 5 },
      verified: true,
      versionTested: '1.0.0',
    },
    {
      serverSlug: 'postgres',
      rating: 5,
      title: 'Excellent PostgreSQL integration',
      content: 'Works flawlessly with my PostgreSQL databases. The query tool is powerful and the schema exploration is helpful.',
      categories: { documentation: 5, reliability: 5, easeOfUse: 5, performance: 4 },
      verified: true,
      versionTested: '1.0.0',
    },
    {
      serverSlug: 'github',
      rating: 4,
      title: 'Great for GitHub automation',
      content: 'Very useful for automating GitHub workflows. Would love to see more PR management features.',
      categories: { documentation: 4, reliability: 5, easeOfUse: 4, performance: 5 },
      verified: true,
      versionTested: '1.0.0',
    },
  ];

  for (const review of reviews) {
    const server = await prisma.mCPServer.findUnique({
      where: { slug: review.serverSlug },
    });
    
    if (server) {
      await prisma.review.create({
        data: {
          serverId: server.id,
          authorId: adminUser.id,
          rating: review.rating,
          title: review.title,
          content: review.content,
          categories: review.categories,
          verified: review.verified,
          versionTested: review.versionTested,
          status: 'APPROVED',
        },
      });
      console.log('Created review for:', review.serverSlug);
    }
  }

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
