import { Body, Controller, Post, UseGuards } from '@nestjs/common'
import { JwtAuthGuard } from '../auth/jwt.guard'
import { StorageService } from '../storage/storage.service'
import { IsString } from 'class-validator'

class SignDto {
  @IsString() filename!: string
  @IsString() contentType!: string
}

@Controller('uploads')
export class UploadsController {
  constructor(private storage: StorageService) { }

  @UseGuards(JwtAuthGuard)
  @Post('sign')
  async sign(@Body() dto: SignDto) {
    const key = `${Date.now()}-${dto.filename}`
    const url = await this.storage.presignPut(key, dto.contentType)
    return { key, url }
  }
}
