import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { StorageModule } from './storage/storage.module'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { ProfileModule } from './profile/profile.module'
import { CheckinsModule } from './checkins/checkins.module'
import { UploadsModule } from './uploads/uploads.module'
import { RecordsModule } from './records/records.module'
import { AchievementsModule } from './achievements/achievements.module'
import { RankingModule } from './ranking/ranking.module'
import { AdminModule } from './admin/admin.module'

@Module({
  imports: [StorageModule, PrismaModule, AuthModule, ProfileModule, CheckinsModule, UploadsModule, RecordsModule, AchievementsModule, RankingModule, AdminModule],
  controllers: [AppController],
  providers: [],
})
export class AppModule { }
