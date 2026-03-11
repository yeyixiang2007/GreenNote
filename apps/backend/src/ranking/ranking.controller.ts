import { Controller, Get, Query } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

function since(period: 'week' | 'month' | 'total') {
  const now = new Date()
  if (period === 'week') return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  if (period === 'month') return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  return null
}

@Controller('ranking')
export class RankingController {
  constructor(private prisma: PrismaService) { }

  @Get()
  async get(@Query('period') period: 'week' | 'month' | 'total' = 'total') {
    const from = since(period)
    const where: any = {}
    if (from) where.createdAt = { gte: from }
    const grouped: Array<{ userId: string; _sum: { points: number | null } }> = await this.prisma.checkin.groupBy({
      by: ['userId'],
      _sum: { points: true },
      where,
    })
    const userIds = grouped.map((g) => g.userId)
    const users: Array<{ id: string; email: string | null; name: string | null }> = await this.prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, email: true, name: true },
    })
    const map = new Map<string, { email: string | null; name: string | null }>(users.map((u) => [u.id, { email: u.email, name: u.name }]))
    const ranking = grouped
      .map((g) => ({
        userId: g.userId,
        points: g._sum?.points || 0,
        name: map.get(g.userId)?.name || '用户',
        email: map.get(g.userId)?.email || '',
      }))
      .sort((a: { points: number }, b: { points: number }) => b.points - a.points)
      .map((r: any, idx: number) => ({ rank: idx + 1, ...r }))
    return { period, ranking }
  }
}
