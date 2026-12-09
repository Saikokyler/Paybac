# Paybac

Aplicación web para gestionar tu presupuesto mensual: cargá tus gastos recurrentes, marcá lo que vas pagando en un calendario y mirá estadísticas de en qué se te va la plata.

## Características

- **Plantillas recurrentes**: gastos mensuales, de inicio de mes o semanales.
- **Calendario visual**: cada día muestra sus gastos y si ya están pagados.
- **Categorías y estadísticas**: progreso de pago, gasto por categoría, tendencia mensual y gastos más altos.
- **Cuentas con email verificado**: login con email y contraseña, verificación por Resend y sesión segura con cookie `HttpOnly`.
- **Landing page** pública y panel privado (`/dashboard`) protegido por middleware.

## Stack y estructura

- Bun workspaces + Next.js 16 (Pages Router) + React 18 + TypeScript.
- Tailwind CSS 4, junto al CSS existente (`styled-jsx` y CSS global).
- Prisma + PostgreSQL; Resend para email de verificación.
- `jose` para firmar la sesión en cookie `HttpOnly`.

```text
apps/web/          # aplicación Next.js
  pages/           # rutas y API
  components/      # interfaz
  lib/             # auth y lógica de negocio
  prisma/          # esquema y migraciones
  proxy.ts         # protección de /dashboard
package.json       # workspace y scripts Bun
bun.lock           # lockfile del monorepo
```

## Desarrollo local

1. Instalá [Bun](https://bun.com/docs/installation) y las dependencias desde la raíz:
   ```bash
   bun install
   ```
2. Copiá `apps/web/.env.example` a `apps/web/.env` y completá las variables. Esta versión requiere PostgreSQL; no uses una URL `file:`. Prisma y Next.js leerán las variables desde `apps/web/.env`.
3. Creá las tablas de desarrollo:
   ```bash
   bun run --filter @paybac/web prisma:migrate
   ```
4. Iniciá el servidor desde la raíz:
   ```bash
   bun run dev
   ```
5. Abrí <http://localhost:3000>.

Comandos adicionales:

```bash
bun run typecheck
bun run --filter @paybac/web prisma:studio
bun run --filter @paybac/web clean-db # borra todos los usuarios y gastos (¡cuidado!)
```

## Variables de entorno

| Variable | Para qué sirve |
|---|---|
| `DATABASE_URL` | Cadena de conexión PostgreSQL. |
| `SESSION_SECRET` | Secreto para firmar la cookie. Generá uno con `openssl rand -base64 32`. Se acepta `NEXTAUTH_SECRET` como compatibilidad. |
| `RESEND_API_KEY` | API key de [Resend](https://resend.com/api-keys). |
| `EMAIL_FROM` | Remitente, por ejemplo `Paybac <onboarding@resend.dev>`. |
| `APP_URL` | URL pública (sin barra final); en Vercel puede omitirse para usar `VERCEL_URL`. |

Ver [`EMAIL_SETUP.md`](EMAIL_SETUP.md) para configurar Resend.

## Despliegue en Vercel

1. Creá o conectá una base PostgreSQL y configurá `DATABASE_URL`.
2. Configurá en Vercel las variables `SESSION_SECRET`, `RESEND_API_KEY` y `EMAIL_FROM`; opcionalmente, `APP_URL` si querés fijar la URL pública. Habilitalas para Production y, si corresponde, Preview.
3. Importá el repositorio y establecé **Root Directory** en `apps/web`. El `vercel.json` de esa carpeta instala el workspace con Bun, aplica `prisma migrate deploy` y luego ejecuta el build de Next.js.
4. Para entregar emails en producción, verificá un dominio propio en Resend; `onboarding@resend.dev` tiene restricciones de prueba.

La base de datos y Resend siguen siendo dependencias externas de la app; no se crean ni configuran automáticamente al desplegar.
