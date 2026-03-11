import { Controller, Get, Req, UseGuards } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { JwtAuthGuard } from '../auth/jwt.guard'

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
}
