# Plan de migración del front-end de JavaScript a TypeScript

Actividad de la Unidad 3 de Mantenimiento de Software (Ibero). La técnica es la **migración** (SWEBOK v3, cap. 5, sección 4.3): el front-end de PedidosSur pasa de JavaScript (`.js` / `.jsx`) a TypeScript (`.ts` / `.tsx`) sin cambiar lo que ve el usuario.

## Por qué migrar

- El back-end ya está en TypeScript (NestJS), pero el front-end no. Si la API cambia un campo, el front-end no se entera hasta que algo falla en el navegador.
- Las pantallas usan campos de la API (`stockMinimo`, `fechaEntrega`, `ruta`, etc.) escritos a mano. Un nombre mal escrito no da error: solo deja la pantalla en blanco o muestra `undefined`. Con tipos, el editor lo marca antes de ejecutar.
- Son 32 archivos y unas 3100 líneas de código (sin contar el CSS). Es un tamaño que permite migrar por partes sin detener el proyecto.

## Alcance

| Entra | No entra |
|---|---|
| Los 32 archivos de `frontend/src` | El back-end (ya está en TypeScript) |
| `vite.config.js`, `index.html` y `package.json` del front-end | Cambios de diseño o de funcionalidad |
| Un archivo de tipos con los modelos que devuelve la API | Pruebas automáticas del front-end (quedan como trabajo futuro) |

## Estrategia

Migración **incremental**: TypeScript se instala con `allowJs`, de modo que archivos `.jsx` y `.tsx` conviven mientras dura la migración y la aplicación compila en cada paso. Se migra de abajo hacia arriba: primero lo que no depende de nada (configuración, API, utilidades) y al final las pantallas que lo usan todo.

## Fases

| Fase | Qué se hace | Cómo se comprueba |
|---|---|---|
| 0. Línea base | Rama `migracion/frontend-typescript`, issue #12, build actual funcionando | `npm run build` sin errores |
| 1. Infraestructura | Instalar `typescript`, `@types/react` y `@types/react-dom`; crear `tsconfig.json` con `allowJs`; script `typecheck` | `npm run typecheck` y `npm run build` pasan sin tocar código |
| 2. Tipos y capa de datos | `src/types/modelos.ts` con los modelos de la API; migrar `config`, `api/`, `hooks/` y `context/` | `typecheck` sin errores |
| 3. Componentes | Migrar `components/` con sus props tipadas | `typecheck` sin errores |
| 4. Pantallas | Migrar `pages/` y `pages/movil/`, luego `App` y `main` | `typecheck` sin errores |
| 5. Cierre | Quitar `allowJs`, activar `strict` completo, `vite.config.ts`, actualizar README | `typecheck`, `build`, prueba manual de cada pantalla con los tres roles |

Cada fase es un commit en la rama. Al final se abre un *pull request* que cierra el issue #12.

## Criterios de aceptación

1. No queda ningún `.js` ni `.jsx` en `frontend/src`.
2. `npm run typecheck` (`tsc --noEmit`) termina con 0 errores en modo `strict`.
3. `npm run build` genera el sitio igual que antes.
4. Las pantallas de escritorio y móvil funcionan igual con los usuarios de gerencia, ventas y bodega.

## Riesgos y cómo los manejo

| Riesgo | Qué hago |
|---|---|
| Los tipos no coinciden con lo que de verdad responde la API | Los tipos salen de las entidades y DTO del back-end, no de memoria |
| Usar `any` para que compile y perder el beneficio | `strict` activo desde la fase 1; `any` solo donde se justifique en un comentario |
| Romper una pantalla al renombrar | Build y revisión de la pantalla en cada fase |
| Algo falla después de la fusión | La migración entra en un solo *merge*; `git revert -m 1 <merge>` deja `main` como estaba |
