# Contador de gastos — Next.js + TypeScript

Aplicación web moderna para gestionar tu presupuesto mensual con estilo y tranquilidad.

## Características

✓ **Plantilla estándar**: Define una plantilla de gastos que se repite cada mes
✓ **Gastos semanales**: Especifica gastos que ocurren cada semana en un día particular (ej: Guitarra - Lunes)
✓ **Editar en cualquier momento**: Modifica gastos, cantidades o detalles
✓ **Marcar como pagado**: Tacha gastos al pagarlos (visual intuitivo)
✓ **Activar/Desactivar**: Desactiva una instancia individual si un día no tienes la actividad
✓ **Diseño relajante**: Paleta cyan oscuro apagado, sin distracciones

## Cómo usar

```bash
npm install
npm run dev
```

Luego abre **http://localhost:3000**

## Tipos de gastos

### Mensual
Se repite el mismo día cada mes (ej: Alquiler, Servicios)

### Inicio de mes
Se repite al inicio de cada mes (ej: Pago de tarjeta)

### Cada semana
Especifica un día (Lun, Mar, etc.) y se muestra cada ocurrencia de ese día en el mes.
- Guitarra - Lunes → Muestra cada lunes del mes
- Puedes desactivar un día específico si no hay clase
- Cada instancia se marca pagada independientemente

## Flujo típico

1. **Crear plantilla**: Define los gastos recurrentes
2. **Navega meses**: Usa los botones anterior/siguiente
3. **Selecciona un día**: Haz clic en el calendario
4. **Marca pagados**: Checkbox para registrar qué pagaste en ese día
5. **Edita sobre la marcha**: Desactiva un gasto si no aplica
6. **Personaliza**: Edita la plantilla en cualquier momento

## Vista

- **Calendario** (izquierda): Muestra todos los días del mes
  - Días con gastos resaltados en cyan
  - Indicador de cantidad o checkmark si todos están pagados
  - Haz clic para ver detalles

- **Detalle del día** (derecha): Lista de gastos del día seleccionado
  - Total y pagado hasta el momento
  - Checkboxes para marcar pagado/activo
  - Responde a clicks en el calendario en tiempo real

## Estructura

```
pages/
  └── index.tsx           # Página principal
components/
  ├── TemplateManager.tsx    # Gestiona la plantilla
  ├── MonthlyExpenseList.tsx # Lista mensual (expande semanales)
  └── QuickAddForm.tsx       # Agregar gastos rápido
lib/
  ├── storage.ts          # localStorage
  ├── types.ts            # Tipos TypeScript
  └── uid.ts              # Generador de IDs
```

## Almacenamiento

Los datos se guardan en **localStorage** (privado en tu máquina).

Para hospedar en el futuro: agregar API con base de datos + autenticación.

## Tech Stack

- Next.js 14
- React 18
- TypeScript 5.6
- CSS-in-JS (styled-jsx)


