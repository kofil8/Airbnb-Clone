import { Injectable } from '@nestjs/common';
import { computeQuote } from '@acme/shared';

@Injectable()
export class QuoteService {
  calculate(params: Parameters<typeof computeQuote>[0]) {
    return computeQuote(params);
  }
}
