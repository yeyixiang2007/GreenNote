import { Module } from '@nestjs/common'
import { AchievementsController } from './achievements.controller'
import { PrismaModule } from '../prisma/prisma.module'

@Module({
  imports: [PrismaModule],
  controllers: [AchievementsController],
})
export class AchievementsModule {}
