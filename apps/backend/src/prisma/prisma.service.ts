import { Injectable, OnModuleInit } from '@nestjs/common'
const { PrismaClient } = require('@prisma/client')

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    if (process.env.NODE_ENV !== 'test') {
      await this.$connect()
    }
  }
}
