import type { NextApiRequest, NextApiResponse } from 'next'
import { checkCredentials } from '@/lib/auth'
import { createSessionToken, serializeSessionCookie } from '@/lib/session'
import { toClientMessage } from '@/lib/api-error'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {}
  const { email, password } = body

  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Email y contraseña requeridos' })
  }

  try {
    const result = await checkCredentials(email, password)

    if (result.status === 'not_found' || result.status === 'invalid_password') {
      return res.status(401).json({ error: 'Email o contraseña incorrectos' })
    }

    if (result.status === 'unverified') {
      return res.status(403).json({ error: 'Verifica tu email antes de iniciar sesión', code: 'unverified' })
    }

    const { user } = result
    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name ?? undefined,
    })
    res.setHeader('Set-Cookie', serializeSessionCookie(token))

    return res.status(200).json({ id: user.id, email: user.email, name: user.name })
  } catch (error) {
    console.error('Error en login:', error)
    return res.status(500).json({ error: toClientMessage(error, 'Error en login') })
  }
}
