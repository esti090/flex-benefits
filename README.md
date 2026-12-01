# Flex Benefits

Panel de **retribución flexible** para empleados: cada persona ve su presupuesto mensual, lo reparte entre beneficios (comida, transporte, guardería, formación, salud) y sigue el estado de sus solicitudes.

**Demo:** https://esti090.github.io/flex-benefits/

![Captura del panel](docs/screenshot.png)

## Stack

- **React 19 + TypeScript** (modo `strict`, `noUncheckedIndexedAccess`)
- **Tailwind CSS v4**
- **Vite** para desarrollo y build
- **Zod** para validar formularios
- **Vitest + Testing Library** para tests unitarios y de integración
- **GitHub Actions**: typecheck, tests y despliegue automático a GitHub Pages en cada push a `main`

## Qué hace

- Resumen del presupuesto del mes con el uso por categoría.
- Buscador y filtro de beneficios. Cada tarjeta muestra cuánto puedes asignar todavía.
- Formulario de asignación con validación en tiempo real. El máximo es el menor entre el límite del beneficio y el presupuesto que te queda.
- Historial de solicitudes con su estado (pendiente, aprobada o rechazada). Las pendientes se pueden cancelar.
- Estados de carga, error con reintento y listas vacías.

## Decisiones técnicas

**API REST detrás de una interfaz.** Los componentes dependen de `BenefitsApi`, no de `fetch`. Hay dos implementaciones:
`createHttpApi` (REST real: `GET /me`, `GET /benefits`, `GET /requests`, `POST /requests`, `DELETE /requests/:id`) y `createMockApi` (en memoria, con latencia y errores configurables). Si existe `VITE_API_URL` se usa la real; si no, la simulada. Gracias a esto la demo funciona sin backend y los tests no necesitan red.

**Lógica de negocio separada de la UI.** Los cálculos de presupuesto (`src/lib/budget.ts`) y la validación (`src/lib/validation.ts`) son funciones puras, testeadas por separado. Los importes se redondean a céntimos para evitar errores de coma flotante (`0.1 + 0.2`).

**Estado con `useReducer`.** Un reducer tipado como unión discriminada (`loading | error | ready`) hace imposibles los estados incoherentes. La carga lanza las tres peticiones en paralelo con `Promise.all`.

**Cancelación optimista.** Al cancelar, la solicitud desaparece al instante. Si el servidor falla, se restaura en su posición y se muestra el error.

**Accesibilidad.** HTML semántico, `label` en todos los campos, `aria-invalid` y `aria-describedby` en los errores, `aria-live` para los mensajes, barras de progreso con `role="progressbar"` y foco visible en todos los controles.

## Cómo lo he desarrollado con IA

He usado IA (Claude) como pareja de programación para:

- Proponer la arquitectura inicial y comparar alternativas (por ejemplo, `useReducer` frente a una librería de estado o de data fetching).
- Generar los casos límite de los tests: decimales, importes negativos o presupuesto agotado.
- Revisar la accesibilidad de los formularios.

<!-- TODO (Esti): añade aquí 1 o 2 ejemplos concretos de algo que cambiaste o corregiste respecto a lo que propuso la IA, y por qué. Es lo que más interesa en una entrevista. -->

## Arrancar en local

```bash
npm install
npm run dev        # http://localhost:5173/flex-benefits/
npm test           # tests
npm run build      # build de producción
```

Para conectar con un backend real, copia `.env.example` a `.env` y rellena `VITE_API_URL`.

## Estructura

```
src/
├── api/          # Contrato BenefitsApi + implementaciones HTTP y mock
├── components/   # Componentes de UI
├── hooks/        # useDashboard: carga de datos y acciones
├── lib/          # Lógica pura: presupuesto, validación, formato
├── state/        # Reducer del panel
└── App.tsx
```

## Próximos pasos

- Selector de mes e histórico anual.
- Migrar la carga de datos a TanStack Query (caché, reintentos).
- Tests end-to-end con Playwright.
