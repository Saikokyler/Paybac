import type { NextApiRequest, NextApiResponse } from 'next'
import { regenerateVerificationToken } from '@/lib/auth'
import { sendVerificationEmail } from '@/lib/email'
import { toClientMessage } from '@/lib/api-error'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { email } = req.body
  if (!email) {
    return res.status(400).json({ error: 'Email requerido' })
  }

  try {
    const user = await regenerateVerificationToken(email)
    if (user) {
      await sendVerificationEmail(email, user.verificationToken!)
    }

    // Mismo mensaje siempre exista o no la cuenta, para no filtrar qué emails están registrados.
    return res.status(200).json({ message: 'Si el email existe y no está verificado, se envió un nuevo enlace.' })
  } catch (error) {
    console.error('Error reenviando verificación:', error)
    return res.status(500).json({ error: toClientMessage(error, 'No se pudo reenviar el email de verificación') })
  }
}
