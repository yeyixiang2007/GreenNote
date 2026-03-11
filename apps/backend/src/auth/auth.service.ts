import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { JwtService } from '@nestjs/jwt'
import * as argon2 from 'argon2'

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(email: string, password: string, name?: string) {
    const existing = await this.prisma.user.findUnique({ where: { email } })
    if (existing) throw new Error('Email already registered')
    const passwordHash = await argon2.hash(password)
    const user = await this.prisma.user.create({
      data: { email, passwordHash, name },
    })
    const token = await this.jwt.signAsync({ sub: user.id, email: user.email })
    return { token, user: { id: user.id, email: user.email, name: user.name } }
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } })
    if (!user) throw new Error('Invalid credentials')
    const ok = await argon2.verify(user.passwordHash, password)
    if (!ok) throw new Error('Invalid credentials')
    const token = await this.jwt.signAsync({ sub: user.id, email: user.email })
    return { token, user: { id: user.id, email: user.email, name: user.name } }
  }

  async refresh(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } })
    if (!user) throw new Error('Invalid user')
    const token = await this.jwt.signAsync({ sub: user.id, email: user.email })
    return { token }
  }
}
