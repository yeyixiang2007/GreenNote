import { Controller, Get } from '@nestjs/common'
import { Registry, collectDefaultMetrics } from 'prom-client'

@Controller()
export class AppController {
  private registry: Registry

  constructor() {
    this.registry = new Registry()
    collectDefaultMetrics({ register: this.registry })
  }

  @Get('health')
  health() {
    return { ok: true }
  }

  @Get('version')
  version() {
    return { version: '0.0.1' }
  }

  @Get('metrics')
  async metrics() {
    return this.registry.metrics()
  }
}
