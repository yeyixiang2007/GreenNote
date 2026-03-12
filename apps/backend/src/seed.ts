
import { PrismaClient, CheckinType, CheckinMode } from '@prisma/client'
import * as argon2 from 'argon2'

const prisma = new PrismaClient()

async function main() {
  const email = 'demo@greennote.local'
  const passwordHash = await argon2.hash('Password123!')
  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, passwordHash, name: 'Demo User' },
  })
  console.log('seed user', user.id)
  await prisma.checkin.create({
    data: {
      userId: user.id,
      type: CheckinType.reuse,
      mode: CheckinMode.text,
      description: '自带餐具打卡（种子数据）',
      points: 10,
    },
  })
  await prisma.checkin.create({
    data: {
      userId: user.id,
      type: CheckinType.green_travel,
      mode: CheckinMode.photo,
      description: '绿色出行（种子数据）',
      imageKey: 'seed-image-key',
      points: 20,
    },
  })
  await prisma.achievement.create({
    data: {
      userId: user.id,
      badge: 'first',
      level: 1,
    },
  })
}

main().finally(async () => {
  await prisma.$disconnect()
})
