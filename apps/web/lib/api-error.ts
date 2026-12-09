// En desarrollo mostramos el mensaje real del error para poder diagnosticar
// problemas de configuracion (env vars faltantes, DB no accesible, etc).
// En produccion devolvemos un mensaje generico para no filtrar detalles internos.
export function toClientMessage(error: unknown, fallback: string): string {
  if (process.env.NODE_ENV === 'production') return fallback
  const detail = error instanceof Error ? error.message : String(error)
  return `${fallback} (${detail})`
}
