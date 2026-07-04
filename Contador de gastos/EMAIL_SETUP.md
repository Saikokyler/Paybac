# Configuracion de Email

El registro necesita enviar el mail de verificacion. Si el envio falla, la API ahora devuelve error y elimina el usuario recien creado para no dejar cuentas bloqueadas.

## Desarrollo local con MailHog

La configuracion actual de `.env.local` usa MailHog:

```env
EMAIL_HOST="localhost"
EMAIL_PORT="1025"
EMAIL_FROM="noreply@contador-gastos.local"
EMAIL_SECURE="false"
```

Para probar registros en local:

1. Descarga MailHog desde https://github.com/mailhog/MailHog/releases.
2. Ejecuta `MailHog.exe`.
3. Registra una cuenta en la app.
4. Abre `http://localhost:8025` para ver el email de verificacion.

Con MailHog el mail no llega a Gmail real; queda capturado en la bandeja local de MailHog.

## SMTP real

Para que el mail llegue a una casilla real, reemplaza la configuracion de `.env.local` por credenciales SMTP reales. Ejemplo con Gmail:

```env
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_FROM="tu-email@gmail.com"
EMAIL_USER="tu-email@gmail.com"
EMAIL_PASSWORD="contrasena-de-aplicacion"
EMAIL_SECURE="false"
```

En Gmail, `EMAIL_PASSWORD` debe ser una contrasena de aplicacion, no la contrasena normal de la cuenta.

Luego reinicia el servidor de Next para que tome las variables nuevas.
