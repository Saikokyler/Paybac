import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'

export default function VerifyEmailPage() {
  const router = useRouter()
  const { token } = router.query
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!token) return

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
          setMessage('Email verificado correctamente. Redirigiendo al login...')
          setTimeout(() => {
            router.push('/')
          }, 3000)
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
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, var(--bg-darker) 0%, var(--bg-dark) 100%)',
      color: 'var(--fg)',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      <div style={{
        textAlign: 'center',
        maxWidth: '400px',
        padding: '40px',
        background: 'var(--card-bg)',
        borderRadius: '16px',
        border: '1px solid var(--border)',
      }}>
        <h1 style={{ marginBottom: '20px' }}>Verificación de Email</h1>
        
        {status === 'loading' && (
          <>
            <p>Verificando tu email...</p>
            <div style={{
              marginTop: '20px',
              fontSize: '2rem',
              animation: 'spin 1s linear infinite',
            }}>⏳</div>
          </>
        )}
        
        {status === 'success' && (
          <>
            <p style={{ color: '#5fa9a0', fontSize: '1.1rem' }}>✅ {message}</p>
          </>
        )}
        
        {status === 'error' && (
          <>
            <p style={{ color: '#ff9999' }}>❌ {message}</p>
            <button
              onClick={() => router.push('/')}
              style={{
                marginTop: '20px',
                padding: '10px 20px',
                background: 'var(--cyan-dark)',
                color: 'var(--fg)',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
              }}
            >
              Volver al inicio
            </button>
          </>
        )}
      </div>

      <style jsx>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  )
}
