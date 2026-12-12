# PedidosSur

Aplicación web para la gestión de pedidos, inventario y despachos de la Distribuidora Surcolombiana de Alimentos S.A.S. (caso de estudio, Neiva).

Proyecto académico de Kerly Vanessa Sarrias Rojas, Corporación Universitaria Iberoamericana, para dos materias:

- **Electiva I: Diseño de Aplicaciones Web.** El diseño sale del briefing y los wireframes de la Actividad 2 (menú lateral, azul para acciones, naranja para alertas, verde para lo terminado, tipografía Roboto).
- **Desarrollo de Aplicaciones Web.** El documento de la Actividad 4 (Normas APA 7) está en [`docs/`](docs/).

> **Migración a TypeScript (Unidad 3).** El front-end pasó de JavaScript a TypeScript por fases; el plan está en [`docs/PLAN_MIGRACION_TYPESCRIPT.md`](docs/PLAN_MIGRACION_TYPESCRIPT.md) y el trabajo en el issue #12.

> **Taller de Mantenimiento de Software (Actividad 4).** Este repositorio toma PedidosSur como proyecto funcional para practicar Git y GitHub. Las cinco historias de usuario que se implementan están en [`docs/HISTORIAS_DE_USUARIO.md`](docs/HISTORIAS_DE_USUARIO.md) y cada una tiene su *issue*, su rama y su *pull request*.

**En línea:** https://pedidossur.netlify.app · API y Swagger: https://pedidossur-api.onrender.com/api/docs

## Tecnologías

| Parte | Tecnología |
|---|---|
| Back-end | NestJS 11, TypeORM, JWT, class-validator |
| Documentación de la API | Swagger / OpenAPI (`@nestjs/swagger`) |
| Base de datos | SQLite (desarrollo y demostración) o PostgreSQL |
| Front-end | React 19 + Vite, TypeScript (modo `strict`), React Router 7, Axios, Context API y hooks |
| Gráficos | SVG propio, sin librerías |
| Despliegue | Render (API) y Netlify (front-end) |

## Módulos

| Pantalla | Qué hace | Rol |
|---|---|---|
| Presentación (`/`) | Página pública del proyecto con el video de demostración | Público |
| Inicio | Pedidos y ventas del día, pendientes, alertas de stock, ventas de la semana | Todos |
| Pedidos | Lista con pestañas por estado, filtros, exportación; nuevo pedido y detalle con línea de tiempo | Todos |
| Inventario | Disponible, reservado y mínimo; entradas, salidas y kardex | Todos (movimientos: bodega y gerencia) |
| Despachos | Pedidos sin ruta, asignación a rutas, salida del camión, planilla | Bodega y gerencia |
| Reportes | Ventas por día, zona, producto, cliente y vendedor; exportación a Excel | Gerencia |
| Clientes | Directorio con zona de reparto | Todos |
| Móvil (`/movil`) | Ruta del día, toma de pedido, catálogo y perfil | Vendedor y gerencia |

## Estructura

```
pedidossur/
├── backend/            API REST (NestJS)
│   └── src/
│       ├── auth/       login con JWT y guard de roles
│       ├── productos/  CRUD de productos
│       ├── clientes/   CRUD de clientes
│       ├── pedidos/    pedidos, detalle, historial y cambios de estado
│       ├── inventario/ existencias y movimientos (kardex)
│       ├── despachos/  rutas y asignación de pedidos
│       ├── reportes/   indicadores y reportes por periodo
│       └── database/   datos de prueba
├── frontend/           interfaz web (React + TypeScript)
│   └── src/
│       ├── types/      modelos de la API (modelos.ts)
│       ├── api/        instancia de Axios y servicios
│       ├── context/    AuthContext (sesión)
│       ├── hooks/      useApi (useState + useEffect), useCarrito (useReducer)
│       ├── components/ Layout, MovilLayout, RutaPrivada, gráficos, íconos
│       └── pages/      una página por ruta; pages/movil para el vendedor
├── docs/               documento Word y capturas
├── render.yaml         despliegue de la API en Render
├── netlify.toml        despliegue del front-end en Netlify
└── docker-compose.yml  PostgreSQL + API
```

## Cómo ejecutarlo

Requisitos: Node.js 20 o superior.

**1. API**

```bash
cd backend
npm install
npm run start:dev
```

La API queda en `http://localhost:3100/api` y la documentación Swagger en `http://localhost:3100/api/docs`.
Por defecto usa SQLite (archivo `pedidossur.db`) y la primera vez carga datos de prueba: 16 productos, 12 clientes, 3 rutas y dos semanas de pedidos. Para empezar de cero basta borrar `pedidossur.db`.

**2. Front-end** (en otra terminal)

```bash
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:5173`. Para revisar los tipos sin abrir el navegador: `npm run typecheck` (el `npm run build` también lo ejecuta antes de compilar).

**Usuarios de prueba** (contraseña `Sur2026*`):

| Correo | Rol | Puede |
|---|---|---|
| gerente@pedidossur.co | Gerente | todo |
| vendedor@pedidossur.co | Vendedor (Carlos Méndez, zonas Norte, Oriente y Municipios) | registrar pedidos y clientes, versión móvil |
| luisa@pedidossur.co | Vendedora (Luisa Peña, zonas Centro y Sur) | igual que el anterior |
| bodega@pedidossur.co | Bodega | cambiar estados, armar rutas, entradas y salidas de inventario |

### Con PostgreSQL (Docker)

```bash
docker compose up --build
```

## Pruebas automáticas

Las reglas de negocio más delicadas (dígito de verificación del NIT, cédulas y cambios de estado de los pedidos) tienen pruebas con el ejecutor nativo de Node.js, sin librerías adicionales:

```bash
cd backend
npm test        # compila con nest build y ejecuta node --test test/*.test.js
```

## Endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| POST | /api/auth/login | Inicia sesión y devuelve el token |
| GET | /api/productos?buscar= | Lista productos |
| POST | /api/productos | Crea un producto (gerente, bodega) |
| GET | /api/clientes | Lista clientes |
| POST | /api/clientes | Registra un cliente |
| GET | /api/pedidos?estado= | Lista pedidos |
| POST | /api/pedidos | Crea un pedido y descuenta inventario (vendedor, gerente) |
| PATCH | /api/pedidos/:id/estado | Cambia el estado (bodega, gerente) |
| GET | /api/inventario | Existencias con disponible y reservado |
| POST | /api/inventario/movimientos | Entrada o salida de bodega (bodega, gerente) |
| GET | /api/despachos | Pedidos sin ruta y avance de cada ruta |
| POST | /api/despachos/rutas/:id/pedidos | Asigna pedidos a una ruta (bodega, gerente) |
| GET | /api/reportes/resumen | Indicadores del inicio |
| GET | /api/reportes/periodo?desde=&hasta= | Reporte de ventas (gerente) |

## Despliegue

- **API:** en Render, *New + → Blueprint* y elegir este repositorio; toma la configuración de `render.yaml` (plan gratuito, Node 22). En la demostración usa SQLite, que se vuelve a crear con los datos de prueba cada vez que el servicio se reinicia. Para datos permanentes: `DB_TYPE=postgres`, `DATABASE_URL` y `DB_SSL=true`.
- **Front-end:** en Netlify, *Add new site → Import an existing project → GitHub* y elegir este repositorio; toma la configuración de `netlify.toml` (carpeta `frontend`, variable `VITE_API_URL` y la redirección para React Router).
- El plan gratuito de Render duerme el servidor sin uso: la primera carga puede tardar cerca de un minuto.
- El video de la demostración se configura en `frontend/src/config.ts` (`VIDEO_URL`).
