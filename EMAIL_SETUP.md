# Configuración de email (Resend)

El registro manda un email de verificación real usando [Resend](https://resend.com).
Si el envío falla, la API devuelve error y elimina el usuario recién creado, para no
dejar cuentas huérfanas sin poder verificar.

## 1. Crear cuenta y obtener la API key

1. Registrate gratis en https://resend.com.
2. Andá a **API Keys** y creá una nueva key.
3. Copiala: la vas a usar como `RESEND_API_KEY`.

## 2. Desarrollo local

En tu `.env`:

```env
RESEND_API_KEY="re_xxxxxxxxxxxx"
EMAIL_FROM="Paybac <onboarding@resend.dev>"
APP_URL="http://localhost:3000"
```

`onboarding@resend.dev` es el remitente de prueba de Resend: **sin verificar un
dominio propio, solo entrega emails a la casilla con la que te registraste en
Resend** (esto lo define Resend, no la app). Sirve perfecto para probar el registro
con tu propia cuenta durante el desarrollo.

Registrate en la app con ese mismo email y vas a recibir el link de verificación.

## 3. Producción (dominio propio, opcional pero recomendado)

Para poder verificar emails de cualquier usuario en producción:

1. En Resend, andá a **Domains → Add Domain** y agregá el dominio que uses (ej. `paybac.app`).
2. Cargá los registros DNS (SPF/DKIM) que te muestra Resend en tu proveedor de DNS.
3. Una vez verificado, cambiá `EMAIL_FROM` a algo como `Paybac <no-reply@paybac.app>`.

Si no tenés dominio propio todavía, podés lanzar igual con `onboarding@resend.dev`
mientras seas vos quien prueba el registro; para usuarios reales vas a necesitar
verificar un dominio en algún momento.

## 4. Variables en Vercel

En **Settings → Environment Variables** de tu proyecto en Vercel, agregá:

- `RESEND_API_KEY`
- `EMAIL_FROM`
- (opcional) `APP_URL` — si no la seteás, la app arma el link de verificación con
  `https://` + la variable automática `VERCEL_URL` que provee Vercel.

Guardá, y volvé a desplegar (o simplemente el próximo deploy ya las toma).
