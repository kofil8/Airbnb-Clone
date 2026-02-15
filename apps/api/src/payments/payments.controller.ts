import { Body, Controller, Headers, Param, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('connect/onboard')
  connectOnboard(@Body() body: { userId: string }) {
    return this.paymentsService.createConnectOnboarding(body.userId);
  }

  @Post('webhook')
  webhook(@Req() req: Request, @Headers('stripe-signature') signature: string) {
    const raw = req.body as Buffer;
    return this.paymentsService.processWebhook(raw, signature);
  }
}
