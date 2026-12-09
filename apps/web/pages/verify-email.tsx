import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'
import { AlertCircleIcon, CheckCircleIcon, LoaderIcon } from '../components/icons'

export default function VerifyEmailPage() {
  const router = useRouter()
  const { token } = router.query
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')
  const verificationStarted = useRef<string | null>(null)

  useEffect(() => {
    if (typeof token !== 'string' || !token || verificationStarted.current === token) return
    verificationStarted.current = token

    async function verify() {
      try {
        const res = await fetch('/api/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        })

        const data = await res.json()

        if (res.ok) {
          setStatus('success')
          setMessage('Email verificado correctamente. Te estamos llevando a tu panel...')
          setTimeout(() => {
            router.push('/dashboard')
          }, 1800)
        } else {
          setStatus('error')
          setMessage(data.error || 'Error verificando email')
        }
      } catch (error) {
        setStatus('error')
        setMessage('Error de conexión')
      }
    }

    verify()
  }, [token, router])

  return (
    <div className="page">
      <div className="card">
        <h1>Verificación de email</h1>

        {status === 'loading' && (
          <div className="status">
            <LoaderIcon size={28} className="status-icon" />
            <p>Verificando tu email...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="status">
            <CheckCircleIcon size={28} className="status-icon success" />
            <p className="success-text">{message}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="status">
            <AlertCircleIcon size={28} className="status-icon error" />
            <p className="error-text">{message}</p>
            <button onClick={() => router.push('/auth')}>Volver al inicio de sesión</button>
          </div>
        )}
      </div>

      <style jsx>{`
        .page {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: var(--bg-darker);
          padding: 20px;
        }

        .card {
          text-align: center;
          max-width: 400px;
          width: 100%;
          padding: 40px;
          background: var(--card-bg);
          border-radius: 16px;
          border: 1px solid var(--border);
        }

        h1 {
          margin-bottom: 24px;
          font-size: 1.3rem;
        }

        .status {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
        }

        .status-icon {
          color: var(--cyan-main);
        }

        .status-icon.success {
          color: var(--cyan-main);
        }

        .status-icon.error {
          color: var(--danger);
        }

        .success-text {
          color: var(--fg);
        }

        .error-text {
          color: var(--danger);
        }

        button {
          margin-top: 6px;
        }
      `}</style>
    </div>
  )
}
