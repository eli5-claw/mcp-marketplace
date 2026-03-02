import { Injectable, Inject, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaClient } from '@mcp-marketplace/database';
import { CreateOrganizationDto } from './organizations.dto';

@Injectable()
export class OrganizationsService {
  constructor(@Inject('PRISMA') private prisma: PrismaClient) {}

  async getUserOrganizations(userId: string) {
    const memberships = await this.prisma.orgMember.findMany({
      where: { userId },
      include: {
        organization: true,
      },
    });

    return memberships.map((m) => ({
      ...m.organization,
      role: m.role,
    }));
  }

  async create(dto: CreateOrganizationDto, ownerId: string) {
    const slug = dto.slug || dto.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const existing = await this.prisma.organization.findUnique({
      where: { slug },
    });

    if (existing) {
      throw new ConflictException('Organization slug already exists');
    }

    const org = await this.prisma.organization.create({
      data: {
        slug,
        name: dto.name,
        plan: 'FREE',
        settings: {
          privateRegistry: false,
          requireApproval: true,
          allowedSources: ['registry', 'community'],
        },
      },
    });

    // Add creator as owner
    await this.prisma.orgMember.create({
      data: {
        organizationId: org.id,
        userId: ownerId,
        role: 'OWNER',
      },
    });

    return {
      ...org,
      memberCount: 1,
    };
  }

  async findOne(slug: string) {
    const org = await this.prisma.organization.findUnique({
      where: { slug },
      include: {
        _count: {
          select: { members: true },
        },
      },
    });

    if (!org) {
      throw new NotFoundException('Organization not found');
    }

    return {
      ...org,
      memberCount: org._count.members,
    };
  }

  async getServers(slug: string) {
    const org = await this.prisma.organization.findUnique({
      where: { slug },
    });

    if (!org) {
      throw new NotFoundException('Organization not found');
    }

    const servers = await this.prisma.mCPServer.findMany({
      where: {
        organizationId: org.id,
      },
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        status: true,
        rating: true,
        stats: true,
        categories: true,
      },
    });

    return {
      data: servers,
      filters: {
        approved: servers.filter((s) => s.status === 'APPROVED').length,
        pending: servers.filter((s) => s.status === 'PENDING').length,
        rejected: servers.filter((s) => s.status === 'REJECTED').length,
      },
    };
  }
}
