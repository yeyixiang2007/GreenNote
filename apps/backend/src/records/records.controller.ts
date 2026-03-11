import { Controller, Delete, Get, Param, Put, Query, Req, UseGuards, Body } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { JwtAuthGuard } from '../auth/jwt.guard'
import { IsOptional, IsString } from 'class-validator'

class UpdateRecordDto {
  @IsOptional() @IsString() description?: string
  @IsOptional() @IsString() imageKey?: string
}

@Controller('records')
export class RecordsController {
  constructor(private prisma: PrismaService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async list(@Req() req: any, @Query('mode') mode?: 'photo' | 'text') {
    const userId = req.user?.userId
    const where: any = { userId }
    if (mode) where.mode = mode
    const items = await this.prisma.checkin.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: { id: true, type: true, mode: true, createdAt: true, points: true, description: true, imageKey: true },
    })
    return items
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async detail(@Req() req: any, @Param('id') id: string) {
    const userId = req.user?.userId
    const item = await this.prisma.checkin.findFirst({
      where: { id, userId },
      select: { id: true, type: true, mode: true, createdAt: true, points: true, description: true, imageKey: true },
    })
    return item
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateRecordDto) {
    const userId = req.user?.userId
    const item = await this.prisma.checkin.update({
      where: { id },
      data: { description: dto.description, imageKey: dto.imageKey },
    })
    if (item.userId !== userId) {
      // naive guard: reset update if not owner
      await this.prisma.checkin.update({ where: { id }, data: { description: item.description, imageKey: item.imageKey } })
      throw new Error('Forbidden')
    }
    return { ok: true }
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string) {
    const userId = req.user?.userId
    const item = await this.prisma.checkin.findUnique({ where: { id } })
    if (!item || item.userId !== userId) throw new Error('Not found')
    await this.prisma.checkin.delete({ where: { id } })
    return { ok: true }
  }
}
