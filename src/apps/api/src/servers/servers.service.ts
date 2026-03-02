import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@mcp-marketplace/database';
import { CreateServerDto } from './servers.dto';

@Injectable()
export class ServersService {
  constructor(@Inject('PRISMA') private prisma: PrismaClient) {}

  async findAll(options: {
    page: number;
    perPage: number;
    category?: string;
    search?: string;
    sort?: 'popular' | 'newest' | 'rating';
  }) {
    const { page, perPage, category, search, sort = 'popular' } = options;

    const where: any = {
      status: 'APPROVED',
    };

    if (category) {
      where.categories = {
        has: category,
      };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { shortDescription: { contains: search, mode: 'insensitive' } },
      ];
    }

    let orderBy: any = {};
    switch (sort) {
      case 'newest':
        orderBy = { publishedAt: 'desc' };
        break;
      case 'rating':
        orderBy = { rating: { average: 'desc' } };
        break;
      case 'popular':
      default:
        orderBy = { stats: { installCount: 'desc' } };
        break;
    }

    const [servers, total] = await Promise.all([
      this.prisma.mCPServer.findMany({
        where,
        orderBy,
        skip: (page - 1) * perPage,
        take: perPage,
        select: {
          id: true,
          slug: true,
          name: true,
          shortDescription: true,
          rating: true,
          stats: true,
          categories: true,
          transport: true,
          runtime: true,
        },
      }),
      this.prisma.mCPServer.count({ where }),
    ]);

    return {
      data: servers,
      pagination: {
        page,
        perPage,
        total,
        totalPages: Math.ceil(total / perPage),
      },
    };
  }

  async findOne(slug: string) {
    const server = await this.prisma.mCPServer.findUnique({
      where: { slug },
      include: {
        reviews: {
          where: { status: 'APPROVED' },
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            author: {
              select: { id: true, name: true, avatarUrl: true },
            },
          },
        },
      },
    });

    if (!server) {
      throw new NotFoundException('Server not found');
    }

    // Track view
    await this.prisma.mCPServer.update({
      where: { id: server.id },
      data: {
        stats: {
          ...server.stats as any,
          viewCount: ((server.stats as any)?.viewCount || 0) + 1,
        },
      },
    });

    return server;
  }

  async create(dto: CreateServerDto, ownerId: string) {
    const slug = dto.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const server = await this.prisma.mCPServer.create({
      data: {
        slug,
        name: dto.name,
        description: dto.description,
        shortDescription: dto.shortDescription,
        repositoryUrl: dto.repositoryUrl,
        homepageUrl: dto.homepageUrl,
        transport: dto.transport.toUpperCase() as any,
        runtime: dto.runtime.toUpperCase() as any,
        mcpVersion: '1.0',
        categories: dto.categories,
        capabilities: dto.capabilities || [],
        installCommand: `npx ${dto.name.toLowerCase().replace(/\s+/g, '-')}`,
        ownerId,
        status: 'PENDING',
        version: '1.0.0',
        configurationSchema: {},
        stats: { downloadCount: 0, installCount: 0, viewCount: 0, lastWeekDownloads: 0 },
        rating: { average: 0, count: 0, breakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } },
      },
    });

    return server;
  }

  async getCategories() {
    const result = await this.prisma.mCPServer.findMany({
      where: { status: 'APPROVED' },
      select: { categories: true },
    });

    const categories = new Map<string, number>();
    result.forEach((server) => {
      server.categories.forEach((cat) => {
        categories.set(cat, (categories.get(cat) || 0) + 1);
      });
    });

    return Array.from(categories.entries()).map(([name, count]) => ({
      name,
      count,
    }));
  }

  async getTrending(limit: number) {
    return this.prisma.mCPServer.findMany({
      where: { status: 'APPROVED' },
      orderBy: { stats: { lastWeekDownloads: 'desc' } },
      take: limit,
      select: {
        id: true,
        slug: true,
        name: true,
        shortDescription: true,
        rating: true,
        stats: true,
        categories: true,
        transport: true,
        runtime: true,
      },
    });
  }

  async trackInstall(slug: string) {
    const server = await this.prisma.mCPServer.findUnique({
      where: { slug },
    });

    if (!server) {
      throw new NotFoundException('Server not found');
    }

    const stats = server.stats as any;
    await this.prisma.mCPServer.update({
      where: { id: server.id },
      data: {
        stats: {
          ...stats,
          installCount: (stats?.installCount || 0) + 1,
          downloadCount: (stats?.downloadCount || 0) + 1,
        },
      },
    });

    return { success: true };
  }
}
