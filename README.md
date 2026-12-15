# Universidad Digital

Aplicación web de gestión académica universitaria. Permite iniciar sesión con
distintos roles y trabajar con usuarios, materias, períodos académicos,
inscripciones, calificaciones y tareas personales. El proyecto está compuesto
por una interfaz web (frontend) y una API HTTP (backend) conectadas a una base
de datos PostgreSQL.

> Este README es la guía general del proyecto. Las cuentas y los valores de
> configuración de ejemplo son únicamente para desarrollo local; no los uses
> en producción.

## Contenido

- [Qué hace el software](#qué-hace-el-software)
- [Tecnologías](#tecnologías)
- [Estructura](#estructura)
- [Requisitos](#requisitos)
- [Puesta en marcha paso a paso](#puesta-en-marcha-paso-a-paso)
- [Cómo usar la aplicación](#cómo-usar-la-aplicación)
- [API y endpoints](#api-y-endpoints)
- [Pruebas y verificaciones](#pruebas-y-verificaciones)
- [Configuración de producción](#configuración-de-producción)
- [Documentación relacionada](#documentación-relacionada)

## Qué hace el software

Universidad Digital ofrece una interfaz para los siguientes flujos:

- **Autenticación:** iniciar y cerrar sesión, consultar la identidad del usuario
  activo y proteger las vistas según el rol.
- **Administración:** gestionar usuarios y roles, materias, períodos
  académicos, inscripciones y calificaciones.
- **Docencia:** consultar el catálogo académico y trabajar con inscripciones y
  calificaciones según las capacidades que ofrece la API.
- **Estudiante:** consultar información académica y realizar acciones de
  inscripción que la API permita.
- **Tareas personales:** crear, consultar, marcar, actualizar y eliminar tareas
  asociadas al usuario autenticado.

Los roles principales son **Administrador**, **Docente** y **Estudiante**. El
frontend presenta paneles y rutas diferentes por rol. La autorización efectiva
debe aplicarse en el backend: ocultar una pantalla o un botón no protege por sí
mismo un endpoint.

## Tecnologías

| Componente | Tecnologías principales |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, React Router y Axios |
| Interfaz y pruebas frontend | CSS, Vitest, jsdom y React Testing Library |
| Pruebas de navegador | Cypress |
| Backend | Python, FastAPI, Pydantic v2 y SQLAlchemy 2 |
| Persistencia | PostgreSQL con el driver Psycopg 3 |
| Seguridad | JWT (`python-jose`) y hashes de contraseña con `passlib[bcrypt]` |
| Pruebas backend | pytest, pytest-cov, Ruff y SQLite temporal para pruebas |

El backend está organizado por dominios y separa rutas HTTP, esquemas,
servicios y modelos. La configuración de la API se centraliza en
[backend/app/core/config.py](./backend/app/core/config.py). Al iniciar, la aplicación crea las tablas que
declaran sus modelos si aún no existen. El proyecto no incluye migraciones
Alembic.

## Estructura

```text
.
├── backend/
│   ├── app/
│   │   ├── auth/          # Sesión, login y perfil actual
│   │   ├── core/          # Configuración, DB, seguridad y dependencias
│   │   ├── enrollments/   # Inscripciones y períodos académicos
│   │   ├── grades/        # Calificaciones
│   │   ├── subjects/      # Materias
│   │   ├── tasks/         # Tareas personales
│   │   └── users/         # Usuarios y roles
│   ├── scripts/           # Datos semilla de desarrollo y E2E
│   └── tests/             # Unitarias, integración y E2E de API
├── frontend/
│   ├── src/
│   │   ├── api/           # Cliente HTTP y endpoints
│   │   ├── auth/          # Autenticación y guardas
│   │   ├── components/    # Componentes reutilizables
│   │   ├── hooks/         # Carga y estado de datos
│   │   ├── pages/         # Vistas por caso de uso y rol
│   │   ├── routes/        # Rutas y navegación
│   │   ├── services/      # Integración con la API
│   │   └── tests/         # Pruebas Vitest
│   └── cypress/           # Pruebas end-to-end en navegador
└── README.md
```

## Requisitos

- Python 3.11 o posterior.
- Node.js y npm (versiones compatibles con las dependencias de
  [frontend/package.json](./frontend/package.json)).
- PostgreSQL en ejecución y una base de datos vacía llamada `universidad` (o
  una base propia indicada mediante `DATABASE_URL`).
- PowerShell en los ejemplos siguientes; los comandos de Python y npm también
  pueden ejecutarse desde una terminal equivalente.

## Puesta en marcha paso a paso

### 1. Preparar PostgreSQL

Inicia PostgreSQL y crea una base para desarrollo. Por ejemplo, con `psql`:

```powershell
psql -U postgres -c "CREATE DATABASE universidad;"
```

Si la base ya existe, no es necesario crearla de nuevo. Asegúrate de tener a
mano el usuario, la contraseña, el host y el puerto de tu servidor PostgreSQL.

### 2. Configurar y arrancar el backend

Desde la raíz del repositorio:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-test.txt
```

[backend/requirements-test.txt](./backend/requirements-test.txt) incluye las
dependencias de ejecución y de pruebas del backend. Crea `backend/.env` y
configura la conexión a tu PostgreSQL y una clave JWT privada:

```env
APP_ENV=development
APP_JWT_SECRET=reemplaza-por-un-secreto-local-largo-y-aleatorio
APP_COOKIE_SECURE=false
APP_CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
DATABASE_URL=postgresql+psycopg://USUARIO:CONTRASENA@localhost:5432/universidad
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

Sustituye `USUARIO` y `CONTRASENA` por los datos de tu servidor; si la
contraseña contiene caracteres reservados de URL, codifícalos correctamente.
No compartas ni subas el archivo `.env`. Desde la carpeta `backend`, ejecuta:

```powershell
python -m scripts.seed_users
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

El seed crea o actualiza los tres usuarios locales de prueba y sus roles. La
API crea las tablas al arrancar. La salida de Uvicorn debe indicar que el
servidor está disponible en `http://127.0.0.1:8000`.

### 3. Configurar y arrancar el frontend

Abre otra terminal en la raíz del repositorio y ejecuta:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Si ya existe `frontend/.env`, conserva ese archivo y comprueba que
`VITE_API_BASE_URL` apunte al backend:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Vite muestra la dirección local en la terminal. Por defecto, la aplicación
queda en `http://localhost:3000`.

### 4. Iniciar sesión

Entra a `http://localhost:3000/login` y usa una de estas cuentas de desarrollo:

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@universidad.test` | `Secret123!` |
| Docente | `teacher@universidad.test` | `Secret123!` |
| Estudiante | `student@universidad.test` | `Secret123!` |

Son cuentas compartidas de desarrollo creadas por el script de seed; usa datos
locales y cámbialos antes de cualquier entorno no local. El formulario puede
venir con las credenciales del administrador rellenadas.

### 5. Confirmar que la API está disponible

- Estado del servicio: `http://127.0.0.1:8000/health`
- Documentación interactiva OpenAPI/Swagger: `http://127.0.0.1:8000/docs`
- Esquema OpenAPI: `http://127.0.0.1:8000/openapi.json`

Desde Swagger puedes abrir un endpoint, seleccionar **Try it out**, introducir
los parámetros o el JSON y pulsar **Execute**. Para endpoints protegidos,
autentícate primero en `/auth/login` y usa el botón **Authorize** con el token
JWT devuelto.

## Cómo usar la aplicación

1. **Inicia sesión** con una cuenta habilitada. El backend valida las
   credenciales y entrega un token; el frontend consulta `/auth/me` para cargar
   nombre y roles.
2. **Abre el panel del rol** al que pertenece la cuenta. Las rutas están
   separadas por perfil: estudiante (`/student`), docente (`/teacher`) y
   administración (`/admin`).
3. **Usa el menú** para acceder a las funciones académicas disponibles para ese
   rol. El administrador dispone de vistas para usuarios, materias, períodos,
   inscripciones y calificaciones.
4. **Completa y guarda formularios.** La interfaz valida campos para ayudar al
   usuario; la API valida de nuevo y es la autoridad para las reglas de
   negocio. Los mensajes de error del servicio se muestran en la pantalla.
5. **Gestiona tareas** desde el tablero correspondiente: crea una tarea,
   cambia su estado, actualízala o elimínala. Las tareas son propias del usuario
   autenticado.
6. **Cierra sesión** desde la interfaz. Se solicita el cierre al backend y se
   limpia la sesión del navegador.

Si aparece un error de conexión, verifica que ambos servidores sigan
ejecutándose y que `VITE_API_BASE_URL` y `APP_CORS_ORIGINS` coincidan con las
direcciones que estás usando. Si recibes un error de acceso, comprueba el rol
de la cuenta y los permisos del endpoint.

## API y endpoints

Todos los endpoints se sirven desde la dirección del backend. La API combina
rutas protegidas con rutas académicas cuyo acceso todavía no está restringido
por rol; consulta `/docs` y no des por supuesto que una restricción visual del
frontend también se aplica en el servidor. En particular, la documentación del
frontend registra una limitación de autorización para listados académicos.

| Dominio | Endpoints principales |
| --- | --- |
| Autenticación | `POST /auth/login`, `GET /auth/me`, `POST /auth/logout` |
| Usuarios | `GET/POST /users/`, `GET/PUT/DELETE /users/{id}`, asignación con `POST /users/{user_id}/roles/{role_id}` |
| Roles | Rutas bajo `/roles/` |
| Materias | `GET/POST /subjects/`, `GET/PUT/DELETE /subjects/{id}` |
| Períodos | Rutas bajo `/periods/` |
| Inscripciones | `GET/POST /enrollments/`, `GET/PUT/DELETE /enrollments/{id}` |
| Calificaciones | `GET/POST /grades/`, `GET/PUT/DELETE /grades/{id}` |
| Tareas | `GET/POST /tasks/`, `GET/PATCH/DELETE /tasks/{id}`, `POST /tasks/{id}/toggle` |

Consulta `/docs` para ver los esquemas, parámetros, respuestas y códigos HTTP
vigentes. Las respuestas habituales de error incluyen validación (`422`),
recurso inexistente (`404`), conflicto (`409`) y problemas de autenticación o
autorización.

## Pruebas y verificaciones

### Backend

Desde `backend/`, con el entorno virtual activado:

```powershell
python -m pytest
python -m ruff check app tests
```

Las pruebas usan SQLite temporal para no depender de una instancia de
PostgreSQL. La configuración de pytest genera cobertura y exige el umbral
definido en `backend/pytest.ini`.

### Frontend

Desde `frontend/`:

```powershell
npm test
npx tsc -b
npm run lint
npm run build
```

Las pruebas Vitest no necesitan el backend. `npm run build` también ejecuta la
comprobación de TypeScript.

### Pruebas end-to-end con Cypress

Con PostgreSQL, backend y frontend en ejecución, prepara las cuentas de prueba
desde `backend/`:

```powershell
python -m scripts.seed_e2e
```

Luego, desde `frontend/`, ejecuta una de estas opciones:

```powershell
npm run test:e2e
npm run test:e2e:open
npm run test:e2e:headed
```

La suite automatiza flujos reales en el navegador; requiere los dos servidores
y las cuentas semilla. Consulta `frontend/cypress/README.md` para perfiles,
variables y ejecución de un spec individual.

## Configuración de producción

Esta guía está destinada al desarrollo local. Antes de desplegar:

- Usa una clave JWT aleatoria y secreta, almacenada en el gestor de secretos del
  entorno; no uses la clave de ejemplo ni la clave predeterminada de desarrollo.
- Configura `APP_ENV=production`, `APP_COOKIE_SECURE=true` y
  `APP_CORS_ORIGINS` con los orígenes HTTPS exactos del frontend.
- Sirve frontend y API por HTTPS y configura credenciales, cookies, hosts y
  PostgreSQL para el entorno real.
- Sustituye las cuentas de desarrollo, no uses contraseñas de ejemplo y aplica
  políticas de acceso y respaldo de la base de datos.
- Planifica migraciones de esquema: actualmente el backend usa
  `Base.metadata.create_all()` al iniciar y el repositorio no configura
  Alembic.
- Revisa las reglas de autorización por recurso directamente en la API. Las
  limitaciones de permisos conocidas están recogidas en
  [README_FRONTEND.md](./README_FRONTEND.md) y
  [backend/TESTING.md](./backend/TESTING.md); la autorización del frontend no
  es un control de seguridad suficiente.

## Documentación relacionada

- [README_FRONTEND.md](./README_FRONTEND.md): arquitectura, pantallas,
  autenticación, accesibilidad y límites conocidos de la interfaz.
- [backend/TESTING.md](./backend/TESTING.md): estrategia y convenciones de
  pruebas backend.
- [backend/README_TEST.md](./backend/README_TEST.md): guía de validación manual
  de endpoints.
- [frontend/TESTING.md](./frontend/TESTING.md): estrategia de pruebas Vitest.
- [frontend/cypress/README.md](./frontend/cypress/README.md): configuración y
  uso de Cypress E2E.
- [backend/README.md](./backend/README.md), [backend/READMEv2.md](./backend/READMEv2.md)
  y [backend/READMEv3.md](./backend/READMEv3.md) son documentos históricos de
  backend. Para ejecutar el proyecto sigue esta guía y verifica los detalles
  actuales en la configuración y en `/docs`.
