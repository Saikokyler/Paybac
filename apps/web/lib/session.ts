import { SignJWT, jwtVerify } from 'jose'
import type { NextApiRequest } from 'next'

export const SESSION_COOKIE = 'paybac_session'
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30 // 30 dias

export interface SessionPayload {
  userId: string
  email: string
  name?: string
}

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET?.trim() || process.env.NEXTAUTH_SECRET?.trim()
  if (!secret) {
    throw new Error('Falta configurar SESSION_SECRET')
  }
  return new TextEncoder().encode(secret)
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ email: payload.email, name: payload.name })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey())
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey())
    if (!payload.sub) return null
    return {
      userId: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : '',
      name: typeof payload.name === 'string' ? payload.name : undefined,
    }
  } catch {
    return null
  }
}

function cookieAttributes(maxAge: number): string {
  const parts = ['Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAge}`]
  if (process.env.NODE_ENV === 'production') parts.push('Secure')
  return parts.join('; ')
}

export function serializeSessionCookie(token: string): string {
  return `${SESSION_COOKIE}=${token}; ${cookieAttributes(SESSION_MAX_AGE_SECONDS)}`
}

export function serializeLogoutCookie(): string {
  return `${SESSION_COOKIE}=; ${cookieAttributes(0)}`
}

export async function getSessionFromRequest(req: NextApiRequest): Promise<SessionPayload | null> {
  const token = req.cookies[SESSION_COOKIE]
  if (!token) return null
  return verifySessionToken(token)
}
