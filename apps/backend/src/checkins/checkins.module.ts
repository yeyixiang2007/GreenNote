import { Module } from '@nestjs/common'
import { CheckinsController } from './checkins.controller'
import { PrismaModule } from '../prisma/prisma.module'

@Module({
  imports: [PrismaModule],
  controllers: [CheckinsController],
})
export class CheckinsModule {}
