# Lamatco Backend

API REST para el sistema de reportes Lamatco, construida con Express.js, TypeScript y PostgreSQL.

## Requisitos

- Node.js 20+
- PostgreSQL 14+

## Configuración

1. Copia el archivo de entorno:

```bash
cp .env.example .env
```

2. Edita `.env` con tus credenciales de PostgreSQL y un `JWT_SECRET` seguro.

3. Crea la base de datos en PostgreSQL:

```sql
CREATE DATABASE lamatco;
```

4. Instala dependencias:

```bash
npm install
```

5. Ejecuta las migraciones:

```bash
npm run migrate
```

6. Inicia el servidor en modo desarrollo:

```bash
npm run dev
```

## Scripts disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Servidor con hot-reload |
| `npm run build` | Compila TypeScript a JavaScript |
| `npm start` | Ejecuta la versión compilada |
| `npm run migrate` | Aplica migraciones pendientes |
| `npm run migrate:create -- <nombre>` | Crea un nuevo archivo de migración |
| `npm run typecheck` | Verifica tipos sin compilar |

## Sistema de migraciones

Las migraciones son archivos SQL en `src/migrations/` con el formato `001_descripcion.sql`.

**Crear una nueva migración:**

```bash
npm run migrate:create -- add_reports_table
```

**Aplicar migraciones pendientes:**

```bash
npm run migrate
```

El sistema registra las migraciones aplicadas en la tabla `schema_migrations` para no ejecutarlas dos veces.

## Estructura del proyecto

```
src/
├── config/          # Configuración (env, database)
├── db/              # Scripts de migración
├── middleware/      # Auth, validación, errores
├── migrations/      # Archivos SQL de migración
├── modules/         # Módulos de negocio (auth, users, ...)
│   ├── auth/
│   └── users/
├── routes/          # Agregador de rutas
├── shared/          # Tipos, errores y utilidades compartidas
├── app.ts           # Configuración de Express
└── server.ts        # Punto de entrada
```

## Roles del sistema

| Rol | Descripción |
|-----|-------------|
| `administrador` | Acceso total, gestión de usuarios |
| `tecnico` | Llena y gestiona reportes |
| `cliente` | Consulta reportes asignados |

## Endpoints principales

### Públicos

- `GET /health` — Estado del servidor y base de datos
- `POST /api/v1/auth/login` — Inicio de sesión
- `POST /api/v1/auth/refresh` — Renovar access token
- `POST /api/v1/auth/logout` — Cerrar sesión

### Protegidos

- `GET /api/v1/auth/me` — Perfil del usuario autenticado
- `GET /api/v1/users` — Listar usuarios (solo administrador)
- `POST /api/v1/users` — Crear usuario (solo administrador)
- `GET /api/v1/users/:id` — Obtener usuario (solo administrador)
- `PATCH /api/v1/users/:id` — Actualizar usuario (solo administrador)

## Agregar un nuevo módulo

1. Crea una carpeta en `src/modules/<nombre>/` con:
   - `<nombre>.routes.ts`
   - `<nombre>.controller.ts`
   - `<nombre>.service.ts`
   - `<nombre>.repository.ts`
   - `<nombre>.validation.ts`

2. Registra las rutas en `src/routes/index.ts`.

3. Crea la migración SQL correspondiente y ejecuta `npm run migrate`.
