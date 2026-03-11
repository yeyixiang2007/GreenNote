import { BadRequestException, Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common'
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
    const allowed = new Set(['image/jpeg', 'image/png', 'image/gif'])
    if (!allowed.has(dto.contentType)) {
      throw new BadRequestException('Unsupported content type')
    }
    const key = `${Date.now()}-${dto.filename}`
    const url = await this.storage.presignPut(key, dto.contentType)
    return { key, url }
  }

  @UseGuards(JwtAuthGuard)
  @Get('url')
  async url(@Query('key') key: string) {
    if (!key || typeof key !== 'string') throw new BadRequestException('Invalid key')
    const url = await this.storage.presignGet(key)
    return { url }
  }
}
