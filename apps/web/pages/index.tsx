import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BarChartIcon, CalendarIcon, RepeatIcon, ShieldIcon } from '../components/icons'

const FEATURES = [
  {
    Icon: CalendarIcon,
    title: 'Calendario visual',
    text: 'Mirá tus gastos día por día y marcá lo que ya pagaste con un click.',
  },
  {
    Icon: RepeatIcon,
    title: 'Plantillas recurrentes',
    text: 'Cargá una vez tus gastos mensuales o semanales y se repiten solos.',
  },
  {
    Icon: BarChartIcon,
    title: 'Estadísticas claras',
    text: 'Descubrí en qué categorías se te va la plata y cómo cambia mes a mes.',
  },
  {
    Icon: ShieldIcon,
    title: 'Tu cuenta, tus datos',
    text: 'Accedé desde cualquier dispositivo con tu email, de forma segura.',
  },
]

export default function LandingPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/session')
      .then((res) => {
        if (!cancelled) setIsAuthenticated(res.ok)
      })
      .catch(() => {
        if (!cancelled) setIsAuthenticated(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const primaryHref = isAuthenticated ? '/dashboard' : '/auth?mode=register'
  const primaryLabel = isAuthenticated ? 'Ir a mi panel' : 'Comenzar gratis'

  return (
    <div className="landing">
      <header className="nav">
        <span className="brand">Paybac</span>
        {!isAuthenticated && (
          <Link href="/auth" className="nav-link">Iniciar sesión</Link>
        )}
      </header>

      <section className="hero">
        <h1>Organiza tus gastos con calma, no con estrés</h1>
        <p className="lead">
          Paybac te ayuda a planificar tus gastos mensuales, marcar lo que ya pagaste
          y entender tus hábitos financieros de un vistazo, con un diseño pensado para
          que revisar tu presupuesto sea simple y tranquilo.
        </p>
        <div className="cta-row">
          <Link href={primaryHref} className="cta-primary">{primaryLabel}</Link>
          {!isAuthenticated && (
            <Link href="/auth" className="cta-secondary">Ya tengo cuenta</Link>
          )}
        </div>
      </section>

      <section className="preview" aria-hidden="true">
        <div className="preview-card">
          <div className="preview-summary">
            <div className="preview-metric">
              <span>Pagado este mes</span>
              <strong>$540.00</strong>
            </div>
            <div className="preview-metric">
              <span>Pendiente</span>
              <strong className="pending">$180.00</strong>
            </div>
          </div>
          <div className="preview-bars">
            <div className="preview-bar" style={{ height: '40%' }} />
            <div className="preview-bar" style={{ height: '70%' }} />
            <div className="preview-bar" style={{ height: '55%' }} />
            <div className="preview-bar" style={{ height: '90%' }} />
            <div className="preview-bar" style={{ height: '65%' }} />
            <div className="preview-bar" style={{ height: '80%' }} />
          </div>
        </div>
      </section>

      <section className="features">
        {FEATURES.map(({ Icon, title, text }) => (
          <div key={title} className="feature-card">
            <span className="feature-icon"><Icon size={20} /></span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>

      <footer className="footer">
        <p>Hecho para llevar tus finanzas con tranquilidad. © {new Date().getFullYear()} Paybac.</p>
      </footer>

      <style jsx>{`
        .landing {
          min-height: 100vh;
        }

        .nav {
          max-width: 1100px;
          margin: 0 auto;
          padding: 28px 20px 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .brand {
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--cyan-light);
        }

        .nav-link {
          color: var(--muted);
          font-weight: 500;
        }

        .nav-link:hover {
          color: var(--cyan-light);
        }

        .hero {
          max-width: 760px;
          margin: 0 auto;
          padding: 90px 20px 30px;
          text-align: center;
        }

        .hero h1 {
          font-size: 2.4rem;
          line-height: 1.25;
          margin: 0 0 20px 0;
          color: var(--fg);
          font-weight: 700;
        }

        .lead {
          color: var(--muted);
          font-size: 1.05rem;
          line-height: 1.7;
          margin: 0 auto 32px;
          max-width: 600px;
        }

        .cta-row {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .cta-primary {
          background: var(--cyan-main);
          color: var(--bg-darker);
          padding: 12px 24px;
          border-radius: 10px;
          font-weight: 600;
          text-decoration: none;
          transition: background-color 0.15s ease;
        }

        .cta-primary:hover {
          background: var(--cyan-light);
          text-decoration: none;
        }

        .cta-secondary {
          padding: 12px 24px;
          border-radius: 10px;
          font-weight: 600;
          color: var(--fg);
          border: 1.5px solid var(--border);
          text-decoration: none;
          transition: border-color 0.15s ease, color 0.15s ease;
        }

        .cta-secondary:hover {
          border-color: var(--cyan-main);
          color: var(--cyan-light);
          text-decoration: none;
        }

        .preview {
          max-width: 480px;
          margin: 0 auto;
          padding: 20px 20px 60px;
        }

        .preview-card {
          background: var(--card-bg);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 24px;
        }

        .preview-summary {
          display: flex;
          gap: 16px;
          margin-bottom: 20px;
        }

        .preview-metric {
          flex: 1;
          background: var(--bg-dark);
          border-radius: 10px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-size: 0.85rem;
          color: var(--muted);
        }

        .preview-metric strong {
          font-size: 1.3rem;
          color: var(--cyan-light);
        }

        .preview-metric strong.pending {
          color: #e0b168;
        }

        .preview-bars {
          display: flex;
          align-items: flex-end;
          gap: 10px;
          height: 100px;
        }

        .preview-bar {
          flex: 1;
          border-radius: 4px 4px 2px 2px;
          background: var(--cyan-main);
        }

        .features {
          max-width: 1100px;
          margin: 0 auto;
          padding: 20px 20px 80px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }

        .feature-card {
          background: var(--card-bg);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 24px 20px;
          text-align: center;
        }

        .feature-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: var(--bg-dark);
          color: var(--cyan-light);
          margin-bottom: 14px;
        }

        .feature-card h3 {
          margin: 0 0 8px 0;
          color: var(--fg);
          font-size: 1rem;
          font-weight: 600;
        }

        .feature-card p {
          margin: 0;
          color: var(--muted);
          font-size: 0.88rem;
          line-height: 1.5;
        }

        .footer {
          text-align: center;
          padding: 24px 20px 40px;
          color: var(--muted);
          font-size: 0.85rem;
        }

        @media (max-width: 900px) {
          .features {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 640px) {
          .hero {
            padding: 60px 16px 20px;
          }

          .hero h1 {
            font-size: 1.9rem;
          }

          .features {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}
