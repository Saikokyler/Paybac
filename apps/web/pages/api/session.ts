import type { NextApiRequest, NextApiResponse } from 'next'
import { getSessionFromRequest } from '@/lib/session'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const session = await getSessionFromRequest(req)
  if (!session) {
    return res.status(401).json({ error: 'No autenticado' })
  }

  return res.status(200).json({ id: session.userId, email: session.email, name: session.name })
}
