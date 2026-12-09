import { useState } from 'react'
import { CheckCircleIcon, EyeIcon, EyeOffIcon, LoaderIcon } from './icons'

type Props = {
  initialMode?: 'login' | 'register'
  onLoginSuccess: () => void
}

export default function AuthForm({ initialMode = 'login', onLoginSuccess }: Props) {
  const [isLogin, setIsLogin] = useState(initialMode === 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [needsVerification, setNeedsVerification] = useState(false)
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState('')
  const [registrationSuccess, setRegistrationSuccess] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setNeedsVerification(false)
    setResendMessage('')
    setLoading(true)

    try {
      const endpoint = isLogin ? '/api/login' : '/api/register'
      const body = isLogin ? { email, password } : { email, password, name }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Error en autenticación')
        if (data.code === 'unverified') setNeedsVerification(true)
        setLoading(false)
        return
      }

      if (!isLogin) {
        setRegistrationSuccess(true)
        setRegisteredEmail(email)
        setEmail('')
        setPassword('')
        setName('')
        setLoading(false)
      } else {
        onLoginSuccess()
      }
    } catch (err) {
      setError('Error de conexión')
      setLoading(false)
    }
  }

  async function handleResend() {
    setResending(true)
    setResendMessage('')
    try {
      const res = await fetch('/api/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      setResendMessage(res.ok ? data.message : data.error || 'No se pudo reenviar el email')
    } catch {
      setResendMessage('Error de conexión')
    } finally {
      setResending(false)
    }
  }

  if (registrationSuccess) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h1>Paybac</h1>
          <h2><CheckCircleIcon size={20} className="title-icon" /> Registro completado</h2>

          <div className="success-message">
            <p>Se ha enviado un email de verificación a:</p>
            <p className="email-highlight">{registeredEmail}</p>
            <p>Hacé clic en el enlace del email para verificar tu cuenta y acceder.</p>
          </div>

          <button
            onClick={() => {
              setRegistrationSuccess(false)
              setIsLogin(true)
            }}
            className="secondary full-width"
          >
            Volver al login
          </button>
        </div>

        <style jsx>{`
          .auth-container {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: var(--bg-darker);
            padding: 20px;
          }

          .auth-card {
            background: var(--card-bg);
            border-radius: 16px;
            padding: 40px;
            border: 1px solid var(--border);
            width: 100%;
            max-width: 400px;
          }

          h1 {
            color: var(--fg);
            margin: 0 0 8px 0;
            font-size: 1.5rem;
          }

          h2 {
            display: flex;
            align-items: center;
            gap: 8px;
            color: var(--fg);
            font-weight: 500;
            margin: 0 0 24px 0;
            font-size: 1.05rem;
          }

          .title-icon {
            color: var(--cyan-main);
          }

          .success-message {
            background: var(--bg-dark);
            border: 1px solid var(--border);
            padding: 16px;
            border-radius: 10px;
            margin-bottom: 20px;
            color: var(--fg);
          }

          .success-message p {
            margin: 8px 0;
            font-size: 0.92rem;
          }

          .email-highlight {
            font-weight: 600;
            color: var(--fg);
          }

          .full-width {
            width: 100%;
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Paybac</h1>
        <h2>{isLogin ? 'Inicia sesión' : 'Creá una cuenta'}</h2>

        {error && (
          <div className="error">
            {error}
            {needsVerification && (
              <div className="resend">
                <button type="button" onClick={handleResend} disabled={resending} className="link-btn">
                  {resending ? 'Enviando...' : 'Reenviar email de verificación'}
                </button>
                {resendMessage && <p className="resend-message">{resendMessage}</p>}
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <fieldset>
              <label htmlFor="name">Nombre (opcional)</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre"
              />
            </fieldset>
          )}

          <fieldset>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              required
            />
          </fieldset>

          <fieldset>
            <label htmlFor="password">Contraseña</label>
            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                minLength={isLogin ? undefined : 8}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="toggle-password ghost"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
              </button>
            </div>
            {!isLogin && <span className="hint">Mínimo 8 caracteres</span>}
          </fieldset>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading && <LoaderIcon size={16} />}
            {loading ? 'Cargando...' : isLogin ? 'Inicia sesión' : 'Crear cuenta'}
          </button>
        </form>

        <p className="toggle">
          {isLogin ? '¿Sin cuenta? ' : '¿Tenés cuenta? '}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin)
              setError('')
              setNeedsVerification(false)
            }}
            className="link-btn"
          >
            {isLogin ? 'Registrate' : 'Inicia sesión'}
          </button>
        </p>
      </div>

      <style jsx>{`
        .auth-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: var(--bg-darker);
          padding: 20px;
        }

        .auth-card {
          background: var(--card-bg);
          border-radius: 16px;
          padding: 40px;
          border: 1px solid var(--border);
          width: 100%;
          max-width: 400px;
        }

        h1 {
          color: var(--fg);
          margin: 0 0 8px 0;
          font-size: 1.5rem;
        }

        h2 {
          color: var(--muted);
          font-weight: 500;
          margin: 0 0 24px 0;
          font-size: 1rem;
        }

        .error {
          background: rgba(217, 115, 115, 0.1);
          border: 1px solid var(--danger);
          color: var(--danger);
          padding: 12px;
          border-radius: 10px;
          margin-bottom: 20px;
          font-size: 0.88rem;
        }

        .resend {
          margin-top: 8px;
        }

        .resend-message {
          margin: 6px 0 0 0;
          color: var(--muted);
          font-size: 0.85rem;
        }

        form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        fieldset {
          border: 0;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        input {
          width: 100%;
        }

        .hint {
          font-size: 0.78rem;
          color: var(--muted);
        }

        .password-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .password-wrapper input {
          padding-right: 40px;
        }

        .toggle-password {
          position: absolute;
          right: 4px;
          padding: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--muted);
        }

        .submit-btn {
          width: 100%;
          margin-top: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .toggle {
          text-align: center;
          color: var(--muted);
          margin-top: 20px;
          font-size: 0.9rem;
        }

        .link-btn {
          background: none;
          border: none;
          color: var(--cyan-light);
          cursor: pointer;
          padding: 0;
          font-size: inherit;
          font-weight: 600;
        }

        .link-btn:hover {
          color: var(--cyan-main);
          background: none;
        }
      `}</style>
    </div>
  )
}
