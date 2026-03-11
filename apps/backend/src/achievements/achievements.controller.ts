import { Controller, Get, Req, UseGuards } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { JwtAuthGuard } from '../auth/jwt.guard'

@Controller('achievements')
export class AchievementsController {
  constructor(private prisma: PrismaService) { }

  @UseGuards(JwtAuthGuard)
  @Get()
  async list(@Req() req: any) {
    const userId = req.user?.userId
    const checkins = await this.prisma.checkin.findMany({
      where: { userId },
      select: { id: true, createdAt: true, points: true },
      orderBy: { createdAt: 'desc' },
    })
    const total = checkins.length
    const sumPoints = checkins.reduce((acc: number, c: { points: number | null }) => acc + (c.points || 0), 0)
    const achievements = [
      {
        id: 'first',
        name: '初次尝试',
        description: '完成第一次打卡',
        unlocked: total >= 1,
        progress: `${Math.min(total, 1)}/1`,
      },
      {
        id: 'persistence7',
        name: '坚持不懈',
        description: '累计打卡 7 次',
        unlocked: total >= 7,
        progress: `${Math.min(total, 7)}/7`,
      },
      {
        id: 'pro30',
        name: '低碳达人',
        description: '累计打卡 30 次',
        unlocked: total >= 30,
        progress: `${Math.min(total, 30)}/30`,
      },
      {
        id: 'points100',
        name: '积分达人',
        description: '累计积分达到 100',
        unlocked: sumPoints >= 100,
        progress: `${Math.min(sumPoints, 100)}/100`,
      },
    ]
    return { total, sumPoints, achievements }
  }
}
