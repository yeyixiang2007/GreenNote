import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { JwtAuthGuard } from '../auth/jwt.guard'
import { IsEnum, IsOptional, IsString } from 'class-validator'

enum CheckinType {
  reuse = 'reuse',
  save_energy = 'save_energy',
  green_travel = 'green_travel',
  waste_sorting = 'waste_sorting',
  clean_plate = 'clean_plate',
  planting = 'planting',
}

enum CheckinMode {
  photo = 'photo',
  text = 'text',
}

class CreateCheckinDto {
  @IsEnum(CheckinType) type!: CheckinType
  @IsEnum(CheckinMode) mode!: CheckinMode
  @IsOptional() @IsString() description?: string
  @IsOptional() @IsString() imageKey?: string
}

function computePoints(type: CheckinType) {
  switch (type) {
    case 'reuse':
      return 2
    case 'save_energy':
      return 3
    case 'green_travel':
      return 5
    case 'waste_sorting':
      return 2
    case 'clean_plate':
      return 2
    case 'planting':
      return 8
    default:
      return 1
  }
}

@Controller('checkins')
export class CheckinsController {
  constructor(private prisma: PrismaService) { }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Req() req: any, @Body() dto: CreateCheckinDto) {
    const userId = req.user?.userId
    const points = computePoints(dto.type)
    const checkin = await this.prisma.checkin.create({
      data: {
        userId,
        type: dto.type,
        mode: dto.mode,
        description: dto.description,
        imageKey: dto.imageKey,
        points,
      },
    })
    return checkin
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async get(@Req() req: any, @Param('id') id: string) {
    const userId = req.user?.userId
    const c = await this.prisma.checkin.findFirst({ where: { id, userId } })
    return c
  }
}
