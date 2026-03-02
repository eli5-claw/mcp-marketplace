import { Injectable, Inject, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaClient } from '@mcp-marketplace/database';
import { ConfigService } from '@nestjs/config';
import { LoginDto, RegisterDto, ClerkAuthDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject('PRISMA') private prisma: PrismaClient,
    private jwtService: JwtService,
    private config: ConfigService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password if stored
    if (user.passwordHash) {
      const isValid = await bcrypt.compare(dto.password, user.passwordHash);
      if (!isValid) {
        throw new UnauthorizedException('Invalid credentials');
      }
    }

    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken: token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException('Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name,
        role: 'USER',
        passwordHash,
      },
    });

    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken: token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  /**
   * Authenticate using Clerk JWT
   * This allows integration with Clerk authentication service
   */
  async clerkAuth(dto: ClerkAuthDto) {
    // Verify the Clerk session token
    // In production, this would verify against Clerk's JWKS endpoint
    const clerkSecretKey = this.config.get('CLERK_SECRET_KEY');
    
    if (!clerkSecretKey) {
      throw new UnauthorizedException('Clerk authentication not configured');
    }

    try {
      // Verify the token with Clerk
      // This is a simplified version - in production use @clerk/backend
      const clerkPayload = await this.verifyClerkToken(dto.token);
      
      if (!clerkPayload) {
        throw new UnauthorizedException('Invalid Clerk token');
      }

      // Find or create user
      let user = await this.prisma.user.findUnique({
        where: { email: clerkPayload.email },
      });

      if (!user) {
        user = await this.prisma.user.create({
          data: {
            email: clerkPayload.email,
            name: clerkPayload.name || clerkPayload.email.split('@')[0],
            role: 'USER',
            clerkId: clerkPayload.sub,
          },
        });
      } else if (!user.clerkId) {
        // Link existing user to Clerk
        await this.prisma.user.update({
          where: { id: user.id },
          data: { clerkId: clerkPayload.sub },
        });
      }

      const token = this.jwtService.sign({
        sub: user.id,
        email: user.email,
        role: user.role,
      });

      return {
        accessToken: token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      };
    } catch (error) {
      throw new UnauthorizedException('Clerk authentication failed');
    }
  }

  /**
   * Verify Clerk session token
   * In production, use @clerk/backend package
   */
  private async verifyClerkToken(token: string): Promise<{
    sub: string;
    email: string;
    name?: string;
  } | null> {
    try {
      // This is a placeholder - in production use:
      // import { verifyToken } from '@clerk/backend';
      // return await verifyToken(token, { secretKey: this.config.get('CLERK_SECRET_KEY') });
      
      // For now, decode without verification (development only!)
      const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
      return {
        sub: payload.sub,
        email: payload.email,
        name: payload.name,
      };
    } catch {
      return null;
    }
  }

  /**
   * Generate API key for MCP Gateway access
   */
  async generateApiKey(userId: string) {
    const apiKey = `mcp_${Buffer.from(randomBytes(32)).toString('base64url')}`;
    const hashedKey = await bcrypt.hash(apiKey, 10);

    await this.prisma.apiKey.create({
      data: {
        key: hashedKey,
        userId,
        name: 'MCP Gateway Key',
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
      },
    });

    return { apiKey };
  }

  /**
   * Validate API key
   */
  async validateApiKey(apiKey: string) {
    // Find key by prefix (first 8 chars)
    const prefix = apiKey.slice(0, 8);
    const keys = await this.prisma.apiKey.findMany({
      where: {
        key: { startsWith: prefix },
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      include: { user: true },
    });

    for (const key of keys) {
      if (await bcrypt.compare(apiKey, key.key)) {
        // Update last used
        await this.prisma.apiKey.update({
          where: { id: key.id },
          data: { lastUsedAt: new Date() },
        });
        return key.user;
      }
    }

    return null;
  }
}

import { randomBytes } from 'crypto';
