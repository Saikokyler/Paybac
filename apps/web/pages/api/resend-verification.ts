import type { NextApiRequest, NextApiResponse } from 'next'
import { regenerateVerificationToken } from '@/lib/auth'
import { sendVerificationEmail } from '@/lib/email'
import { toClientMessage } from '@/lib/api-error'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {}
  const { email } = body
  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ error: 'Email requerido' })
  }

  const normalizedEmail = email.trim().toLowerCase()
  if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ error: 'Introduce un email válido' })
  }

  try {
    const user = await regenerateVerificationToken(normalizedEmail)
    if (user) {
      await sendVerificationEmail(user.email, user.verificationToken!)
    }

    // Mismo mensaje siempre exista o no la cuenta, para no filtrar qué emails están registrados.
    return res.status(200).json({ message: 'Si el email existe y no está verificado, se envió un nuevo enlace.' })
  } catch (error) {
    console.error('Error reenviando verificación:', error)
    return res.status(500).json({ error: toClientMessage(error, 'No se pudo reenviar el email de verificación') })
  }
}
