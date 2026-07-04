import { useState } from 'react'

interface AuthUser {
  id: string
  email: string
  name?: string
}

type Props = {
  onAuthSuccess: (user: AuthUser) => void
}

export default function AuthForm({ onAuthSuccess }: Props) {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [registrationSuccess, setRegistrationSuccess] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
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
        setLoading(false)
        return
      }

      if (!isLogin) {
        // Registro exitoso - mostrar mensaje de verificación
        setRegistrationSuccess(true)
        setRegisteredEmail(email)
        setEmail('')
        setPassword('')
        setName('')
        setLoading(false)
      } else {
        // Login exitoso
        sessionStorage.setItem('user', JSON.stringify(data))
        onAuthSuccess(data)
        setLoading(false)
      }
    } catch (err) {
      setError('Error de conexión')
      setLoading(false)
    }
  }

  if (registrationSuccess) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h1>Paybac</h1>
          <h2>✅ Registro completado</h2>

          <div className="success-message">
            <p>Se ha enviado un email de verificación a:</p>
            <p style={{ fontWeight: 'bold' }}>{registeredEmail}</p>
            <p>Haz clic en el enlace del email para verificar tu cuenta y acceder.</p>
          </div>

          <button
            onClick={() => {
              setRegistrationSuccess(false)
              setIsLogin(true)
            }}
            className="secondary"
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
            background: linear-gradient(135deg, var(--bg-darker) 0%, var(--bg-dark) 100%);
            padding: 20px;
          }

          .auth-card {
            background: var(--card-bg);
            border-radius: 16px;
            padding: 40px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
            border: 1px solid var(--border);
            width: 100%;
            max-width: 400px;
          }

          h1 {
            background: linear-gradient(135deg, var(--cyan-light), var(--cyan-main));
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            margin: 0 0 8px 0;
            font-size: 1.8rem;
          }

          h2 {
            color: #5fa9a0;
            margin: 0 0 24px 0;
            font-size: 1.3rem;
          }

          .success-message {
            background: rgba(95, 169, 160, 0.1);
            border: 1px solid #5fa9a0;
            padding: 16px;
            border-radius: 8px;
            margin-bottom: 20px;
            color: var(--fg);
          }

          .success-message p {
            margin: 8px 0;
            font-size: 0.95rem;
          }

          button {
            width: 100%;
            padding: 12px;
            border-radius: 8px;
            border: none;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;
          }

          button.secondary {
            background: var(--cyan-dark);
            color: var(--fg);
          }

          button.secondary:hover {
            background: var(--cyan-main);
            color: var(--bg-dark);
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Paybac</h1>
        <h2>{isLogin ? 'Inicia sesión' : 'Crea una cuenta'}</h2>

        {error && <div className="error">{error}</div>}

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
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="toggle-password"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </fieldset>

          <button type="submit" disabled={loading}>
            {loading ? 'Cargando...' : isLogin ? 'Inicia sesión' : 'Crear cuenta'}
          </button>
        </form>

        <p className="toggle">
          {isLogin ? 'Sin cuenta? ' : 'Tienes cuenta? '}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin)
              setError('')
            }}
            className="link-btn"
          >
            {isLogin ? 'Regístrate' : 'Inicia sesión'}
          </button>
        </p>
      </div>

      <style jsx>{`
        .auth-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: linear-gradient(135deg, var(--bg-darker) 0%, var(--bg-dark) 100%);
          padding: 20px;
        }

        .auth-card {
          background: var(--card-bg);
          border-radius: 16px;
          padding: 40px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
          border: 1px solid var(--border);
          width: 100%;
          max-width: 400px;
        }

        h1 {
          background: linear-gradient(135deg, var(--cyan-light), var(--cyan-main));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin: 0 0 8px 0;
          font-size: 1.8rem;
        }

        h2 {
          color: var(--cyan-light);
          margin: 0 0 24px 0;
          font-size: 1.3rem;
        }

        .error {
          background: rgba(255, 100, 100, 0.1);
          border: 1px solid #ff6464;
          color: #ff9999;
          padding: 12px;
          border-radius: 8px;
          margin-bottom: 20px;
          font-size: 0.9rem;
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

        label {
          font-size: 0.9rem;
          color: var(--fg);
          font-weight: 500;
        }

        input {
          padding: 12px;
          border: 2px solid var(--border);
          border-radius: 8px;
          background: var(--bg-dark);
          color: var(--fg);
          font-size: 1rem;
        }

        input:focus {
          outline: none;
          border-color: var(--cyan-main);
          box-shadow: 0 0 0 3px rgba(95, 169, 160, 0.2);
        }

        .password-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .password-wrapper input {
          width: 100%;
          padding-right: 40px;
        }

        .toggle-password {
          position: absolute;
          right: 12px;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 1.1rem;
          padding: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .toggle-password:hover {
          opacity: 0.7;
        }

        button[type='submit'] {
          background: linear-gradient(135deg, var(--cyan-main) 0%, var(--accent) 100%);
          color: var(--bg-dark);
          border: none;
          padding: 12px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          margin-top: 8px;
        }

        button[type='submit']:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(95, 169, 160, 0.3);
        }

        button[type='submit']:disabled {
          opacity: 0.6;
          cursor: not-allowed;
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
          text-decoration: underline;
          padding: 0;
          font-size: inherit;
        }

        .link-btn:hover {
          color: var(--cyan-main);
        }
      `}</style>
    </div>
  )
}


