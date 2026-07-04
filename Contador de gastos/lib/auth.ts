import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'
import crypto from 'crypto'

const prisma = new PrismaClient()

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

function generateVerificationToken(): string {
  return crypto.randomBytes(32).toString('hex')
}

export async function createUser(email: string, password: string, name?: string) {
  const hashedPassword = await hashPassword(password)
  const verificationToken = generateVerificationToken()
  const verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 horas
  
  return prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name,
      verified: false,
      verificationToken,
      verificationTokenExpires,
    },
  })
}

export async function getUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
  })
}

export async function verifyUser(email: string, password: string) {
  const user = await getUserByEmail(email)
  if (!user) return null
  
  if (!user.verified) return null
  
  const passwordValid = await verifyPassword(password, user.password)
  if (!passwordValid) return null
  
  return user
}

export async function verifyEmailToken(token: string) {
  const user = await prisma.user.findFirst({
    where: {
      verificationToken: token,
      verificationTokenExpires: {
        gt: new Date(),
      },
    },
  })
  
  if (!user) return null
  
  // Actualizar usuario como verificado
  const verified = await prisma.user.update({
    where: { id: user.id },
    data: {
      verified: true,
      verificationToken: null,
      verificationTokenExpires: null,
    },
  })
  
  return verified
}

export { prisma }

