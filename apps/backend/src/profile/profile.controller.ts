import { Body, Controller, Get, Put, Req, UseGuards } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { JwtAuthGuard } from '../auth/jwt.guard'
import { IsString } from 'class-validator'

class UpdateNameDto {
  @IsString() name!: string
}

@Controller('profile')
export class ProfileController {
  constructor(private prisma: PrismaService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async me(@Req() req: any) {
    const userId = req.user?.userId
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    })
    return user
  }

  @UseGuards(JwtAuthGuard)
  @Get('stats')
  async stats(@Req() req: any) {
    const userId = req.user?.userId
    const [count] = await Promise.all([
      this.prisma.checkin.count({ where: { userId } }),
    ])
    return { checkinCount: count }
  }

  @UseGuards(JwtAuthGuard)
  @Put('name')
  async updateName(@Req() req: any, @Body() dto: UpdateNameDto) {
    const userId = req.user?.userId
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { name: dto.name },
      select: { id: true, email: true, name: true },
    })
    return user
  }
}
