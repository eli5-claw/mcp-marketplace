import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@mcp-marketplace/database';
import { CreateReviewDto } from './reviews.dto';

@Injectable()
export class ReviewsService {
  constructor(@Inject('PRISMA') private prisma: PrismaClient) {}

  async findAll(slug: string, options: { page: number; perPage: number }) {
    const server = await this.prisma.mCPServer.findUnique({
      where: { slug },
    });

    if (!server) {
      throw new NotFoundException('Server not found');
    }

    const { page, perPage } = options;

    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where: {
          serverId: server.id,
          status: 'APPROVED',
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage,
        include: {
          author: {
            select: { id: true, name: true, avatarUrl: true },
          },
        },
      }),
      this.prisma.review.count({
        where: {
          serverId: server.id,
          status: 'APPROVED',
        },
      }),
    ]);

    return {
      data: reviews,
      pagination: {
        page,
        perPage,
        total,
        totalPages: Math.ceil(total / perPage),
      },
    };
  }

  async create(slug: string, dto: CreateReviewDto, authorId: string) {
    const server = await this.prisma.mCPServer.findUnique({
      where: { slug },
    });

    if (!server) {
      throw new NotFoundException('Server not found');
    }

    // Check if user already reviewed this server
    const existing = await this.prisma.review.findFirst({
      where: {
        serverId: server.id,
        authorId,
      },
    });

    if (existing) {
      throw new Error('You have already reviewed this server');
    }

    const review = await this.prisma.review.create({
      data: {
        serverId: server.id,
        authorId,
        rating: dto.rating,
        title: dto.title,
        content: dto.content,
        categories: dto.categories || {
          documentation: dto.rating,
          reliability: dto.rating,
          easeOfUse: dto.rating,
          performance: dto.rating,
        },
        versionTested: dto.versionTested,
        status: 'APPROVED', // Auto-approve for now
      },
      include: {
        author: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
    });

    // Update server rating
    await this.updateServerRating(server.id);

    return review;
  }

  private async updateServerRating(serverId: string) {
    const reviews = await this.prisma.review.findMany({
      where: {
        serverId,
        status: 'APPROVED',
      },
      select: { rating: true },
    });

    const count = reviews.length;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const average = count > 0 ? Math.round((sum / count) * 10) / 10 : 0;

    const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach((r) => {
      breakdown[r.rating as keyof typeof breakdown]++;
    });

    await this.prisma.mCPServer.update({
      where: { id: serverId },
      data: {
        rating: {
          average,
          count,
          breakdown,
        },
      },
    });
  }
}
