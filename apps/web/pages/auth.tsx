import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import AuthForm from '../components/AuthForm'

export default function AuthPage() {
  const router = useRouter()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let cancelled = false

    fetch('/api/session')
      .then((res) => {
        if (!cancelled && res.ok) {
          router.replace('/dashboard')
          return
        }
        if (!cancelled) setChecking(false)
      })
      .catch(() => {
        if (!cancelled) setChecking(false)
      })

    return () => {
      cancelled = true
    }
  }, [router])

  if (checking) {
    return <div className="loading">Cargando...</div>
  }

  const initialMode = router.query.mode === 'register' ? 'register' : 'login'

  return (
    <>
      <AuthForm initialMode={initialMode} onLoginSuccess={() => router.push('/dashboard')} />
      <style jsx>{`
        .loading {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--fg);
        }
      `}</style>
    </>
  )
}
