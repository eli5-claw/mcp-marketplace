import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@mcp-marketplace/database';
import { CreateSubscriptionDto } from './payments.dto';

@Injectable()
export class PaymentsService {
  constructor(
    @Inject('PRISMA') private prisma: PrismaClient,
    @Inject('STRIPE') private stripe: any,
    private config: ConfigService,
  ) {}

  async createCheckoutSession(userId: string, dto: CreateSubscriptionDto) {
    const org = await this.prisma.organization.findFirst({
      where: {
        id: dto.organizationId,
        members: {
          some: {
            userId,
            role: { in: ['OWNER', 'ADMIN'] },
          },
        },
      },
    });

    if (!org) {
      throw new NotFoundException('Organization not found or access denied');
    }

    // Create or get Stripe customer
    let customerId = org.stripeCustomerId;
    if (!customerId) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });
      
      const customer = await this.stripe.customers.create({
        email: user?.email,
        name: org.name,
        metadata: {
          organizationId: org.id,
        },
      });
      
      customerId = customer.id;
      
      await this.prisma.organization.update({
        where: { id: org.id },
        data: { stripeCustomerId: customerId },
      });
    }

    const priceId = this.config.get('STRIPE_PRICE_ENTERPRISE');
    if (!priceId) {
      // Demo mode - return mock checkout
      return {
        url: `${dto.successUrl || 'http://localhost:3000/billing/success'}?demo=true`,
        demo: true,
      };
    }

    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: dto.successUrl || 'http://localhost:3000/billing/success?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: dto.cancelUrl || 'http://localhost:3000/billing/cancel',
      subscription_data: {
        metadata: {
          organizationId: org.id,
        },
      },
    });

    return { url: session.url };
  }

  async getSubscription(userId: string) {
    const memberships = await this.prisma.orgMember.findMany({
      where: { userId },
      include: { organization: true },
    });

    const subscriptions = await Promise.all(
      memberships.map(async (m) => {
        const org = m.organization;
        
        if (!org.stripeSubscriptionId) {
          return {
            organizationId: org.id,
            organizationName: org.name,
            status: null,
            plan: org.plan,
          };
        }

        try {
          const subscription = await this.stripe.subscriptions.retrieve(
            org.stripeSubscriptionId,
          );

          return {
            organizationId: org.id,
            organizationName: org.name,
            status: subscription.status,
            plan: org.plan,
            currentPeriodEnd: new Date(subscription.current_period_end * 1000),
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
          };
        } catch {
          return {
            organizationId: org.id,
            organizationName: org.name,
            status: null,
            plan: org.plan,
          };
        }
      }),
    );

    return { subscriptions };
  }

  async handleWebhook(signature: string, rawBody: Buffer) {
    const webhookSecret = this.config.get('STRIPE_WEBHOOK_SECRET');
    
    if (!webhookSecret) {
      // Demo mode - just acknowledge
      return { received: true, demo: true };
    }

    let event;
    try {
      event = this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret,
      );
    } catch (err: any) {
      throw new Error(`Webhook signature verification failed: ${err.message}`);
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const orgId = session.subscription_data?.metadata?.organizationId;
        
        if (orgId) {
          await this.prisma.organization.update({
            where: { id: orgId },
            data: {
              stripeSubscriptionId: session.subscription,
              plan: 'ENTERPRISE',
            },
          });
        }
        break;
      }
      
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const orgId = subscription.metadata?.organizationId;
        
        if (orgId) {
          await this.prisma.organization.update({
            where: { id: orgId },
            data: {
              plan: 'FREE',
              stripeSubscriptionId: null,
            },
          });
        }
        break;
      }
    }

    return { received: true };
  }

  async cancelSubscription(userId: string) {
    // Find user's organization with subscription
    const membership = await this.prisma.orgMember.findFirst({
      where: {
        userId,
        role: { in: ['OWNER', 'ADMIN'] },
      },
      include: { organization: true },
    });

    if (!membership?.organization.stripeSubscriptionId) {
      throw new NotFoundException('No active subscription found');
    }

    await this.stripe.subscriptions.cancel(
      membership.organization.stripeSubscriptionId,
    );

    return { success: true };
  }
}
