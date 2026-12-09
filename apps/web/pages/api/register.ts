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

  const body = req.body && typeof req.body === 'object' ? req.body : {}
  const { email, password, name } = body

  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Email y contraseña requeridos' })
  }

  const normalizedEmail = email.trim().toLowerCase()
  if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ error: 'Introduce un email válido' })
  }

  if (name !== undefined && typeof name !== 'string') {
    return res.status(400).json({ error: 'El nombre no es válido' })
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' })
  }

  try {
    const existing = await getUserByEmail(normalizedEmail)
    if (existing) {
      return res.status(400).json({ error: 'Email ya registrado' })
    }

    const user = await createUser(normalizedEmail, password, typeof name === 'string' ? name.trim() || undefined : undefined)

    try {
      await sendVerificationEmail(user.email, user.verificationToken!)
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
