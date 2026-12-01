# tiendavirtualFL-web

Panel administrativo Next.js de la tienda virtual (`SUPER_ADMIN`, `TENANT_ADMIN` y `TENANT_STAFF`). Consume la API NestJS del repositorio `virtual` (`tiendavirtualFL`) de forma independiente a la web de clientes (`CUSTOMER`).

## Estructura

- `src/app/`: rutas planas y layouts de App Router (composición pura).
  - `(app)/layout.tsx`: protege el panel con `RequireAuth` + `RequirePanelAccess` (rechaza `CUSTOMER`) + `AppShellTemplate` (`/dashboard`, `/catalog` y futuros módulos administrativos).
  - `(app)/catalog/layout.tsx`: protege el catálogo con `RequirePermission("catalog:read")`.
- `src/components/`: UI organizada con **Diseño Atómico**:
  - `atoms/`: primitivos sin lógica de negocio ni stores (`Button`, `Input`, `Label`, `Badge`, `Card`, `Spinner`).
  - `molecules/`: composición de atoms (`FormField`, `StatusBadge`, `StateCard`, `SectionHeader`, `MetaItem`, `NavLink`, `Pagination`, `ProductPrice`, `AlertItem`).
  - `organisms/`: vistas por dominio (`auth/`, `catalog/`, `dashboard/`, `feedback/`) conectadas a un único hook.
  - `templates/`: disposiciones de pantalla (`AuthCardTemplate`, `AppShellTemplate`).
- `src/guards/`: guardas de ruta y permisos (`RequireAuth`, `RequirePermission`).
- `src/hooks/`: lógica reactiva, estado, formularios, navegación y efectos agrupados por dominio (`auth/`, `catalog/`, `dashboard/`, `feedback/`).
- `src/services/`: clientes tipados por recurso contra `/api/v0` (`auth`, `products`, `inventory`, `offers`, `tenants`, `users`).
- `src/providers/`: contexto de sesión (`AuthProvider`).
- `src/store/`: stores Zustand pequeños para feedback global (`loading-store`, `alert-store`).
- `src/lib/`: infraestructura y helpers puros (`http/`, `auth/`, `navigation/`, `ui/`).
- `src/types/`: tipos de contratos de la API.
- `knowledge/`: conocimiento Kaddo (negocio, producto, técnico y delivery).
- `.kaddo/`: artefactos generados por Kaddo; no editar manualmente.
- `.env.example`: variables públicas de configuración; copiar a `.env.local`.

## Puesta en marcha

Requiere Node.js 20+ (el entorno local usa Node 24) y npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

El frontend queda en `http://localhost:3001` para no chocar con la API, que usa `http://localhost:3000`. La API debe estar levantada según `virtual/README.md`, con sus rutas bajo `/api/v0`.

## Validación

```bash
npm run test
npm run format:check
npm run lint
npm run build
```

## Base visual

Los tokens de la paleta, radios, sombras y botones están en `src/app/globals.css`:

- `primary`: `#1d4ed8`, `accent`: `#f97316`, fondo y superficie: `#ffffff`.
- Radio de controles y tarjetas: `4px` (`rounded-ui`).
- Sombra baja de una sola capa (`shadow-low`).
- Botones globales (`.btn`, `.btn-primary`, `.btn-secondary`, `.btn-accent`, `.btn-outline`, `.btn-ghost` y tamaños) expuestos mediante `Button` y `ButtonLink` en `src/components/atoms/button.tsx`.
- Tipografía: `Manrope` para cuerpo y `Instrument Serif` para titulares.

## Servicios, hooks y sesión

- Los servicios CRUD viven en `src/services/` y consumen `src/lib/http/client.ts` (que normaliza errores a `ApiError`, gestiona el loader global y reintenta una vez en `401` cuando el provider configura el refresh).
- Los componentes no llaman a `fetch` ni a `services/` directamente: consumen hooks en `src/hooks/`.
- `AuthProvider` (`src/providers/auth-provider.tsx`) mantiene el access token solo en memoria; el refresh token vive en cookie HttpOnly gestionada por la API. El hook `useAuth` vive en `src/hooks/auth/use-auth.ts`.
- La navegación del dashboard y los accesos rápidos se filtran con `requiredPermission` a partir de los permisos activos devueltos por `GET /api/v0/auth/me`.

## Trabajo con Kaddo

Este repositorio usa Kaddo con el mismo patrón que `virtual`:

- Leer `knowledge/` antes de implementar.
- No editar `.kaddo/` a mano.
- No generar roadmap sin revisar `kaddo questions`.
- No implementar sin un Work Item revisado y en `in-progress` (`kaddo ready <id>` y `kaddo start <id>`).
- Regenerar `AGENTS.md` con `kaddo adapters install opencode --inject`.
- Después de cambios, ejecutar `kaddo guard`.

Skills del proyecto disponibles en `knowledge/skills/`:

- `atomic-design`, `react-hook-form-zod`, `zod-validation`, `zustand-state`, `clean-code`, `ui-design` y `animations`.

Estado actual:

- WI-001: base de frontend con API, sesión, catálogo y detalle (`draft`; requiere revisión humana antes de `kaddo ready WI-001`).
- Carrito, checkout, administración y reportes: candidatos de fases posteriores.

## Notas del entorno

`kaddo init` y parte de `kaddo scan` fallan en este entorno con `ERR_TTY_INIT_FAILED`. La configuración inicial se materializó siguiendo `.kaddo/config.yml` de `virtual` y se completó con `kaddo add agents --all`, `kaddo add skills --all`, `kaddo add stack` y `kaddo adapters install opencode --inject`.
