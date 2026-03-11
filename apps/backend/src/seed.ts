 
const { PrismaClient } = require('@prisma/client')
import * as argon2 from 'argon2'

const prisma = new PrismaClient()

async function main() {
  const email = 'demo@ditan.local'
  const passwordHash = await argon2.hash('Password123!')
  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, passwordHash, name: 'Demo User' },
  })
  console.log('seed user', user.id)
}

main().finally(async () => {
  await prisma.$disconnect()
})
