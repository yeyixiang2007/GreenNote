import { Module } from '@nestjs/common'
import { RankingController } from './ranking.controller'
import { PrismaModule } from '../prisma/prisma.module'

@Module({
  imports: [PrismaModule],
  controllers: [RankingController],
})
export class RankingModule {}
