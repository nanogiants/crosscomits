import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService, HealthIndicatorResult, HttpHealthIndicator } from '@nestjs/terminus';

import { Public } from '../auth/decorators/publicroute';
import { ConfigService } from '../config/config.service';

@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private http: HttpHealthIndicator,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  @Public()
  @HealthCheck()
  check() {
    const result: HealthIndicatorResult = { health: { status: 'up', date: new Date().toString() } };
    return this.health.check([() => result]);
  }
}
