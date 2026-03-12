import { Body, Controller, Delete, Get, Param, Put, Query, Req, UseGuards } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { JwtAuthGuard } from '../auth/jwt.guard'
import { IsOptional, IsString, MaxLength } from 'class-validator'

class UpdateUserNameDto {
    @IsString() @MaxLength(20) name!: string
}

class UpdateRecordAdminDto {
    @IsOptional() @IsString() description?: string
    @IsOptional() @IsString() imageKey?: string
}

function isAdminEmail(email: string | undefined | null) {
    const list = (process.env.ADMIN_EMAILS || '').split(',').map((s) => s.trim()).filter(Boolean)
    if ((process.env as any).ADMIN_ALL === 'true') return true
    if (!email) return false
    return list.includes(email)
}

@Controller('admin')
export class AdminController {
    constructor(private prisma: PrismaService) { }

    @UseGuards(JwtAuthGuard)
    @Get('me')
    async me(@Req() req: any) {
        const email = req.user?.email
        return { isAdmin: isAdminEmail(email) }
    }

    @UseGuards(JwtAuthGuard)
    @Get('users')
    async listUsers(@Req() req: any, @Query('q') q?: string) {
        if (!isAdminEmail(req.user?.email)) throw new Error('Forbidden')
        const where: any = q
            ? { OR: [{ email: { contains: q, mode: 'insensitive' } }, { name: { contains: q, mode: 'insensitive' } }] }
            : undefined
        const users = await this.prisma.user.findMany({
            where,
            select: { id: true, email: true, name: true, createdAt: true },
            orderBy: { createdAt: 'desc' },
        })
        const grouped = await this.prisma.checkin.groupBy({
            by: ['userId'],
            _sum: { points: true },
            _count: { _all: true },
        })
        const agg = new Map<string, { points: number; count: number }>()
        grouped.forEach((g: any) => {
            agg.set(g.userId, { points: g._sum?.points || 0, count: g._count?._all || 0 })
        })
        return users.map((u: { id: string; email: string; name: string | null; createdAt: Date }) => ({
            ...u,
            totalCheckins: agg.get(u.id)?.count || 0,
            totalPoints: agg.get(u.id)?.points || 0,
        }))
    }

    @UseGuards(JwtAuthGuard)
    @Get('users/:id/records')
    async userRecords(@Req() req: any, @Param('id') id: string) {
        if (!isAdminEmail(req.user?.email)) throw new Error('Forbidden')
        const items = await this.prisma.checkin.findMany({
            where: { userId: id },
            orderBy: { createdAt: 'desc' },
            select: { id: true, type: true, mode: true, createdAt: true, points: true, description: true, imageKey: true },
        })
        return items
    }

    @UseGuards(JwtAuthGuard)
    @Put('users/:id/name')
    async updateUserName(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateUserNameDto) {
        if (!isAdminEmail(req.user?.email)) throw new Error('Forbidden')
        const u = await this.prisma.user.update({
            where: { id },
            data: { name: dto.name },
            select: { id: true, email: true, name: true, createdAt: true },
        })
        return u
    }

    @UseGuards(JwtAuthGuard)
    @Delete('users/:id')
    async deleteUser(@Req() req: any, @Param('id') id: string) {
        if (!isAdminEmail(req.user?.email)) throw new Error('Forbidden')
        await this.prisma.user.delete({ where: { id } })
        return { ok: true }
    }

    @UseGuards(JwtAuthGuard)
    @Put('records/:id')
    async updateRecordAdmin(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateRecordAdminDto) {
        if (!isAdminEmail(req.user?.email)) throw new Error('Forbidden')
        await this.prisma.checkin.update({
            where: { id },
            data: { description: dto.description, imageKey: dto.imageKey },
        })
        return { ok: true }
    }

    @UseGuards(JwtAuthGuard)
    @Delete('records/:id')
    async deleteRecordAdmin(@Req() req: any, @Param('id') id: string) {
        if (!isAdminEmail(req.user?.email)) throw new Error('Forbidden')
        await this.prisma.checkin.delete({ where: { id } })
        return { ok: true }
    }
}
