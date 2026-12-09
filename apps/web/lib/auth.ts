import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { prisma } from './prisma'

const VERIFICATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000 // 24 horas

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

function generateVerificationToken(): string {
  return crypto.randomBytes(32).toString('hex')
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export async function createUser(email: string, password: string, name?: string) {
  const hashedPassword = await hashPassword(password)
  const verificationToken = generateVerificationToken()
  const verificationTokenExpires = new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS)

  return prisma.user.create({
    data: {
      email: normalizeEmail(email),
      password: hashedPassword,
      name,
      verified: false,
      verificationToken,
      verificationTokenExpires,
    },
  })
}

export async function getUserByEmail(email: string) {
  return prisma.user.findFirst({
    where: {
      email: {
        equals: normalizeEmail(email),
        mode: 'insensitive',
      },
    },
  })
}

export type CredentialsCheck =
  | { status: 'ok'; user: Awaited<ReturnType<typeof getUserByEmail>> & {} }
  | { status: 'not_found' }
  | { status: 'unverified' }
  | { status: 'invalid_password' }

export async function checkCredentials(email: string, password: string): Promise<CredentialsCheck> {
  const user = await getUserByEmail(email)
  if (!user) return { status: 'not_found' }

  const passwordValid = await verifyPassword(password, user.password)
  if (!passwordValid) return { status: 'invalid_password' }

  if (!user.verified) return { status: 'unverified' }

  return { status: 'ok', user }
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

  return prisma.user.update({
    where: { id: user.id },
    data: {
      verified: true,
      verificationToken: null,
      verificationTokenExpires: null,
    },
  })
}

export async function regenerateVerificationToken(email: string) {
  const user = await getUserByEmail(email)
  if (!user || user.verified) return null

  const verificationToken = generateVerificationToken()
  const verificationTokenExpires = new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS)

  return prisma.user.update({
    where: { id: user.id },
    data: { verificationToken, verificationTokenExpires },
  })
}

export { prisma }
