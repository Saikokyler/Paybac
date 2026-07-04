import type { NextApiRequest, NextApiResponse } from 'next'
import { verifyUser } from '@/lib/auth'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña requeridos' })
  }

  try {
    const user = await verifyUser(email, password)
    if (!user) {
      return res.status(401).json({ error: 'Email o contraseña incorrectos' })
    }

    // En producción, aquí crear un JWT token
    // Por ahora, retornamos el usuario (el cliente guardará en sessionStorage)
    return res.status(200).json({ id: user.id, email: user.email, name: user.name })
  } catch (error) {
    return res.status(500).json({ error: 'Error en login' })
  }
}
