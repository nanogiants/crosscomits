import { Scope } from '@nestjs/common';
import { Inject, Injectable } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import * as Sentry from '@sentry/node';
import { Transaction, SpanContext } from '@sentry/types';
import { Request } from 'express';

/**
 * Because we inject REQUEST we need to set the service as request scoped
 */
@Injectable({ scope: Scope.REQUEST })
export class SentryService {
  transaction: Transaction;

  constructor(@Inject(REQUEST) private request: Request) {
    const { method, headers, url, body } = this.request;

    // this transaction gets finished in the interceptor
    // this class is only for having a service which can get used in other services to start and finish spans
    this.transaction = Sentry.startTransaction({
      name: `Route: ${method} ${url}`,
      op: 'transaction',
    });
    this.transaction.setContext('http', {
      method,
      url,
      headers,
      body,
    });
  }

  startChild(spanContext: SpanContext) {
    return this.transaction.startChild(spanContext);
  }
}
