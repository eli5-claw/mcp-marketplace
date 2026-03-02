import { 
  Controller, 
  Post, 
  Get, 
  Body, 
  Param, 
  Headers,
  UseGuards,
  Request,
  RawBody,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { CreateSubscriptionDto } from './payments.dto';
import { JwtAuthGuard } from '../common/jwt-auth.guard';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create checkout session for enterprise plan' })
  async createCheckoutSession(@Request() req, @Body() dto: CreateSubscriptionDto) {
    return this.paymentsService.createCheckoutSession(req.user.sub, dto);
  }

  @Get('subscription')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current subscription status' })
  async getSubscription(@Request() req) {
    return this.paymentsService.getSubscription(req.user.sub);
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Stripe webhook handler' })
  async handleWebhook(
    @Headers('stripe-signature') signature: string,
    @RawBody() rawBody: Buffer,
  ) {
    return this.paymentsService.handleWebhook(signature, rawBody);
  }

  @Post('cancel')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel subscription' })
  async cancelSubscription(@Request() req) {
    return this.paymentsService.cancelSubscription(req.user.sub);
  }
}
