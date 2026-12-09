import { Resend } from 'resend'

function getAppUrl(): string {
  if (process.env.APP_URL) return process.env.APP_URL
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'http://localhost:3000'
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Error desconocido'
}

export async function sendVerificationEmail(email: string, token: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    throw new Error('Falta configurar RESEND_API_KEY')
  }

  const resend = new Resend(apiKey)
  const verificationUrl = `${getAppUrl()}/verify-email?token=${token}`
  const from = process.env.EMAIL_FROM?.trim() || 'Paybac <onboarding@resend.dev>'

  try {
    const { error } = await resend.emails.send({
      from,
      to: email,
      subject: 'Verifica tu email - Paybac',
      html: `
        <div style="font-family: 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto;">
          <h2 style="color: #3d7268;">Bienvenido a Paybac</h2>
          <p>Para completar tu registro, confirma tu email haciendo clic en el siguiente botón:</p>
          <p style="text-align: center; margin: 28px 0;">
            <a href="${verificationUrl}" style="background-color: #5fa9a0; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600;">
              Verificar mi email
            </a>
          </p>
          <p>O copia y pega este enlace en tu navegador:</p>
          <p style="word-break: break-all;"><code>${verificationUrl}</code></p>
          <p style="color: #888;">Este enlace expira en 24 horas.</p>
        </div>
      `,
      text: `Bienvenido a Paybac. Verifica tu email visitando: ${verificationUrl} (expira en 24 horas)`,
    })

    if (error) {
      throw new Error(error.message)
    }
  } catch (error) {
    console.error('Error sending verification email:', error)
    throw new Error(`No se pudo enviar el email de verificacion: ${getErrorMessage(error)}`)
  }
}
