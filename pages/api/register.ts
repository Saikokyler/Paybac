import type { NextApiRequest, NextApiResponse } from 'next'
import { createUser, getUserByEmail, prisma } from '@/lib/auth'
import { sendVerificationEmail } from '@/lib/email'
import { toClientMessage } from '@/lib/api-error'

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Error desconocido'
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { email, password, name } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña requeridos' })
  }

  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' })
  }

  try {
    const existing = await getUserByEmail(email)
    if (existing) {
      return res.status(400).json({ error: 'Email ya registrado' })
    }

    const user = await createUser(email, password, name)

    try {
      await sendVerificationEmail(email, user.verificationToken!)
    } catch (error) {
      console.error('Error sending verification email:', error)
      await prisma.user.delete({ where: { id: user.id } })

      return res.status(502).json({
        error: `No se pudo enviar el email de verificación. ${getErrorMessage(error)}`,
      })
    }

    return res.status(201).json({
      message: 'Usuario creado. Verifica tu email para acceder.',
      email: user.email,
    })
  } catch (error) {
    console.error('Error registering user:', error)
    return res.status(500).json({ error: toClientMessage(error, 'Error registrando usuario') })
  }
}
