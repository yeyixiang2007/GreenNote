import { Module } from '@nestjs/common'
import { RecordsController } from './records.controller'
import { PrismaModule } from '../prisma/prisma.module'

@Module({
  imports: [PrismaModule],
  controllers: [RecordsController],
})
export class RecordsModule {}
