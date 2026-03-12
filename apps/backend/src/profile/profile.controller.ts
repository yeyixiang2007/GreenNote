import { Body, Controller, Get, Put, Req, UseGuards } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { JwtAuthGuard } from '../auth/jwt.guard'
import { IsString, MaxLength } from 'class-validator'

class UpdateNameDto {
  @IsString() @MaxLength(20) name!: string
}

@Controller('profile')
export class ProfileController {
  constructor(private prisma: PrismaService) { }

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
    const [count, agg] = await Promise.all([
      this.prisma.checkin.count({ where: { userId } }),
      this.prisma.checkin.aggregate({ where: { userId }, _sum: { points: true } }),
    ])
    const totalPoints = agg?._sum?.points ?? 0
    const carbonPerPointKg = parseFloat(process.env.CARBON_PER_POINT_KG || '1')
    const totalCarbonKg = Math.round((totalPoints * carbonPerPointKg + Number.EPSILON) * 100) / 100
    return { checkinCount: count, totalPoints, totalCarbonKg, carbonPerPointKg }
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
