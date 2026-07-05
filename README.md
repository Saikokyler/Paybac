# Paybac

Aplicación web para gestionar tu presupuesto mensual: cargá tus gastos recurrentes,
marcá lo que vas pagando en un calendario y mirá estadísticas de en qué se te va la plata.

## Características

- **Plantillas recurrentes**: gastos mensuales, de inicio de mes o semanales (ej. "Guitarra - Lunes").
- **Calendario visual**: cada día muestra sus gastos y si ya están pagados.
- **Categorías**: cada gasto tiene una categoría (vivienda, comida, transporte, ocio, salud, educación, suscripciones, otros).
- **Estadísticas**: progreso de pago del mes, gasto por categoría, tendencia de los últimos 6 meses y tus gastos más altos.
- **Cuentas con email verificado**: login con email y contraseña, verificación real por email (Resend), sesión segura con cookie httpOnly.
- **Landing page** pública y panel privado (`/dashboard`) protegido por middleware.

## Stack

- Next.js 16 (Pages Router) + React 18 + TypeScript
- Prisma + PostgreSQL
- Resend para el email de verificación
- `jose` para firmar la sesión (JWT en cookie httpOnly, sin dependencias de auth pesadas)
- CSS-in-JS (styled-jsx) + `next/font` (Nunito)

## Desarrollo local

1. Instalá dependencias:
   ```bash
   npm install
   ```
2. Copiá `.env.example` a `.env` y completá las variables (ver [Variables de entorno](#variables-de-entorno)).
3. Creá las tablas en tu base de datos:
   ```bash
   npx prisma migrate dev
   ```
4. Corré el servidor:
   ```bash
   npm run dev
   ```
5. Abrí **http://localhost:3000**.

## Variables de entorno

| Variable | Para qué sirve |
|---|---|
| `DATABASE_URL` | Cadena de conexión Postgres (Neon, Vercel Postgres, Supabase, etc.) |
| `SESSION_SECRET` | Secreto para firmar la cookie de sesión. Generalo con `openssl rand -base64 32` |
| `RESEND_API_KEY` | API key de [Resend](https://resend.com/api-keys) para mandar el email de verificación |
| `EMAIL_FROM` | Remitente de los emails, ej. `Paybac <onboarding@resend.dev>` |
| `APP_URL` | URL pública de la app (para armar el link de verificación). En Vercel se completa sola con `VERCEL_URL` si no la seteás |

Ver `EMAIL_SETUP.md` para el detalle de cómo configurar Resend.

## Desplegar en Vercel

1. **Base de datos Postgres**: en el dashboard de tu proyecto en Vercel, andá a **Storage → Create Database → Postgres** (usa Neon por debajo). Al crearla, Vercel te ofrece conectarla al proyecto y te carga `DATABASE_URL` sola.
2. **Resend**: creá una cuenta gratis en [resend.com](https://resend.com), copiá tu API key desde **API Keys**. Para producción de verdad, verificá tu propio dominio en Resend; mientras no lo hagas, `onboarding@resend.dev` solo entrega a la casilla con la que te registraste en Resend.
3. **Cargar las variables de entorno en Vercel**:
   - Dashboard: **tu proyecto → Settings → Environment Variables** y agregá `SESSION_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM` (y `DATABASE_URL` si no la agregó sola el paso 1). Marcalas para **Production** (y Preview si querés probar antes).
   - O por CLI: `vercel env add SESSION_SECRET production` (repetí por cada variable).
4. **Importar el repo**: en Vercel, **Add New → Project**, elegí este repo. Vercel detecta Next.js automáticamente.
5. **Deploy**: el `build` del proyecto corre `prisma generate && prisma migrate deploy && next build`, así que las tablas se crean solas contra tu Postgres de producción en cada deploy.
6. Listo — tu app queda en `https://tu-proyecto.vercel.app`.

No hace falta `next-auth` ni configurar SMTP: la sesión es una cookie firmada y el único servicio externo es Resend (con plan gratis).

## Estructura

```
pages/            # rutas de Next.js (landing, /auth, /dashboard, /api/*)
components/       # UI: Calendar, DayDetails, TemplateManager, Statistics, etc.
lib/              # auth, sesión, email, categorías, cálculos de gastos/estadísticas
prisma/           # schema.prisma + migraciones
middleware.ts     # protege /dashboard verificando la cookie de sesión
```

## Scripts útiles

```bash
npm run prisma:studio   # explorar la base de datos
npm run clean-db        # borra todos los usuarios y gastos (¡cuidado!)
```
