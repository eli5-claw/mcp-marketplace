import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

@Module({
  controllers: [PaymentsController],
  providers: [
    PaymentsService,
    {
      provide: 'STRIPE',
      useFactory: (config: ConfigService) => {
        const Stripe = require('stripe');
        return new Stripe(config.get('STRIPE_SECRET_KEY') || 'sk_test_dummy', {
          apiVersion: '2023-10-16',
        });
      },
      inject: [ConfigService],
    },
  ],
})
export class PaymentsModule {}
