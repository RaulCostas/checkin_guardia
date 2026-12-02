# Check-in de Guardia — Sistema Web Full-Stack

Sistema web de tamizaje breve de bienestar para médicos residentes del **Hospital Nacional PNP “Luis N. Sáenz”**, compuesto por un monorepo con **NestJS + TypeORM + PostgreSQL** en `/backend` y **React + Vite + Tailwind CSS** en `/frontend`.

## Arquitectura del Monorepo

```text
CHECK-IN-GUARDIA/
├── backend/                  # API REST NestJS + TypeORM + PostgreSQL
│   ├── src/
│   │   ├── checkin/
│   │   │   ├── dto/          # CreateCheckinDto con class-validator
│   │   │   ├── entities/     # Entidad CheckinGuardia
│   │   │   ├── guards/       # AdminTokenGuard (token en .env)
│   │   │   ├── scoring.util.ts
│   │   │   ├── checkin.controller.ts
│   │   │   ├── checkin.service.ts
│   │   │   └── checkin.module.ts
│   │   ├── app.module.ts
│   │   ├── health.controller.ts
│   │   └── main.ts
│   ├── .env.example
│   └── Dockerfile
├── frontend/                 # SPA React + Vite + Tailwind CSS v4
│   ├── src/
│   │   ├── assets/           # Foto del Dr. Jhasmany Ricardo Ojeda Cardona
│   │   ├── components/       # Bienvenida, Registro, BarraProgreso, PreguntaCard, Interludio, SuspiroFisiologico, Resultados
│   │   ├── data/             # Las 15 preguntas, escalas, interpretaciones y micro-estrategias
│   │   ├── pages/            # CheckinPage (/) y AdminPage (/admin)
│   │   ├── services/         # Cliente HTTP hacia /api/checkin
│   │   ├── types/
│   │   └── utils/            # Cálculo de bienestar, validación y exportación CSV
│   ├── .env.example
│   ├── nginx.conf
│   └── Dockerfile
└── docker-compose.yml
```

## Endpoints del Backend

| Método | Ruta | Protección | Descripción |
| --- | --- | --- | --- |
| `POST` | `/api/checkin` | Público | Valida las 15 respuestas, calcula puntajes, riesgos y prioridad clínica (`P1`–`P4`) y guarda el registro en PostgreSQL. |
| `GET` | `/api/checkin` | `x-admin-token` o `Authorization: Bearer <ADMIN_TOKEN>` | Lista todos los check-ins ordenados del más reciente al más antiguo. |
| `GET` | `/api/health` | Público | Verificación de estado del servicio. |

---

## Ejecución en Local (Desarrollo)

### Requisitos previos
- **Node.js 20+** (probado con Node 22) y **npm**
- **PostgreSQL 14+** (o Docker para levantar solo PostgreSQL)

### 1. Base de datos PostgreSQL
Crea la base de datos `checkin_guardia` en tu instancia local de PostgreSQL:

```sql
CREATE DATABASE checkin_guardia;
```

*(Opcional: si tienes Docker, puedes levantar solo PostgreSQL con `docker compose up -d postgres`.)*

### 2. Backend (NestJS)

```bash
cd backend
cp .env.example .env
# Ajusta DB_HOST, DB_PORT, DB_USER, DB_PASS, DB_NAME y ADMIN_TOKEN si es necesario
npm install
npm run start:dev
```

El backend quedará disponible en `http://localhost:3000/api`.

### 3. Frontend (React + Vite + Tailwind)

En otra terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

El frontend quedará disponible en `http://localhost:5173`.
- **Cuestionario Check-in de Guardia:** `http://localhost:5173/`
- **Panel de Administración (tabla + exportación CSV / Excel `.xlsx`):** `http://localhost:5173/admin`
  - Clave por defecto definida en `backend/.env`: `guardia-admin-2026` *(cámbiala en producción)*.

---

## Despliegue con Docker Compose (Producción)

Para levantar PostgreSQL, Backend y Frontend (Nginx) en un solo comando:

```bash
docker compose up --build -d
```

- **Aplicación web y panel `/admin`:** `http://localhost:8080`
- **API directa:** `http://localhost:3000/api`

Para personalizar credenciales y clave de administrador en producción, define variables de entorno antes de levantar el stack (o crea un `.env` en la raíz con `DB_USER`, `DB_PASS`, `DB_NAME`, `ADMIN_TOKEN`).

Para detener los servicios:

```bash
docker compose down
```

---

## Despliegue en Producción (Supabase + Render)

El repositorio incluye un blueprint [render.yaml](./render.yaml) y soporte nativo para **Supabase PostgreSQL con SSL** (`DATABASE_URL` + `DB_SSL=true`).

### 1. Base de datos en Supabase
1. Crea un proyecto en [Supabase](https://supabase.com/).
2. Ve a **Connect** (o *Project Settings → Database*) y copia la cadena de conexión del **Session Pooler** (recomendado para IPv4 en Render):
   ```text
   postgresql://postgres.<proyecto>:<TU_PASSWORD>@aws-0-<region>.pooler.supabase.com:5432/postgres
   ```

### 2. Backend en Render (Web Service)
- **Root Directory:** `backend`
- **Build Command:** `npm ci && npm run build`
- **Start Command:** `npm run start:prod`
- **Health Check Path:** `/api/health`
- **Variables de entorno:**
  - `DATABASE_URL`: URI del Session Pooler de Supabase
  - `DB_SSL`: `true`
  - `DB_SYNCHRONIZE`: `true` *(creará la tabla `checkin_guardia` automáticamente en el primer arranque; luego puedes pasarlo a `false`)*
  - `TZ`: `America/Lima`
  - `ADMIN_TOKEN`: clave segura para acceder a `/admin`
  - `CORS_ORIGIN`: URL pública de tu frontend en Render (ej. `https://checkin-guardia-frontend.onrender.com`)

### 3. Frontend en Render (Static Site)
- **Root Directory:** `frontend`
- **Build Command:** `npm ci && npm run build`
- **Publish Directory:** `dist`
- **Variables de entorno:**
  - `VITE_API_URL`: `https://<tu-backend>.onrender.com/api`
- **Redirect / Rewrite Rule (obligatorio para `/admin`):**
  - Source: `/*` → Destination: `/index.html` → Action: `Rewrite`

*(También puedes desplegar ambos servicios de una sola vez en Render usando **New → Blueprint** y seleccionando este repositorio con `render.yaml`.)*
