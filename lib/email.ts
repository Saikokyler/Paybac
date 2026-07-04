import nodemailer from 'nodemailer'

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(`Falta configurar ${name}`)
  }
  return value
}

function createEmailTransporter() {
  const host = getRequiredEnv('EMAIL_HOST')
  const port = Number.parseInt(getRequiredEnv('EMAIL_PORT'), 10)
  const user = process.env.EMAIL_USER?.trim()
  const pass = process.env.EMAIL_PASSWORD?.trim()

  if (Number.isNaN(port)) {
    throw new Error('EMAIL_PORT debe ser un numero valido')
  }

  if ((user && !pass) || (!user && pass)) {
    throw new Error('EMAIL_USER y EMAIL_PASSWORD deben configurarse juntos')
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: user && pass ? { user, pass } : undefined,
  })
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Error desconocido'
}

export async function sendVerificationEmail(email: string, token: string) {
  const verificationUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/verify-email?token=${token}`
  const transporter = createEmailTransporter()
  
  try {
    await transporter.sendMail({
      from: getRequiredEnv('EMAIL_FROM'),
      to: email,
      subject: 'Verifica tu email - Paybac',
      html: `
        <h2>Bienvenido a Paybac</h2>
        <p>Para completar tu registro, haz clic en el siguiente enlace:</p>
        <a href="${verificationUrl}" style="background-color: #5fa9a0; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Verificar Email
        </a>
        <p>O copia este enlace en tu navegador:</p>
        <p><code>${verificationUrl}</code></p>
        <p>Este enlace expira en 24 horas.</p>
      `,
      text: `Haz clic en el siguiente enlace para verificar tu email: ${verificationUrl}`,
    })
  } catch (error) {
    console.error('Error sending verification email:', error)
    throw new Error(`No se pudo enviar el email de verificacion: ${getErrorMessage(error)}`)
  }
}
