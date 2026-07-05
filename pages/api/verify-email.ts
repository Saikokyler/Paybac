import type { NextApiRequest, NextApiResponse } from 'next'
import { verifyEmailToken } from '@/lib/auth'
import { createSessionToken, serializeSessionCookie } from '@/lib/session'
import { toClientMessage } from '@/lib/api-error'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { token } = req.body

  if (!token) {
    return res.status(400).json({ error: 'Token requerido' })
  }

  try {
    const user = await verifyEmailToken(token)
    if (!user) {
      return res.status(400).json({ error: 'Token inválido o expirado' })
    }

    const sessionToken = await createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name ?? undefined,
    })
    res.setHeader('Set-Cookie', serializeSessionCookie(sessionToken))

    return res.status(200).json({
      message: 'Email verificado correctamente',
      id: user.id,
      email: user.email,
      name: user.name,
    })
  } catch (error) {
    console.error('Error verificando email:', error)
    return res.status(500).json({ error: toClientMessage(error, 'Error verificando email') })
  }
}
