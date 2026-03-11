import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { StorageModule } from './storage/storage.module'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { ProfileModule } from './profile/profile.module'
import { CheckinsModule } from './checkins/checkins.module'
import { UploadsModule } from './uploads/uploads.module'

@Module({
  imports: [StorageModule, PrismaModule, AuthModule, ProfileModule, CheckinsModule, UploadsModule],
  controllers: [AppController],
  providers: [],
})
export class AppModule { }
