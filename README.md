# Notes App — Full-Stack Assignment

A full-stack notes application with JWT authentication, role-based access control (user/admin), and RESTful APIs.

## Assignment compliance

| Requirement | Status |
|-------------|--------|
| Node.js + Express.js | Done |
| MongoDB + Mongoose | Done |
| JWT authentication | Done |
| bcrypt password hashing | Done (`bcryptjs`, bcrypt-compatible API) |
| User registration & login | Done |
| RBAC (user / admin) | Done |
| API versioning `/api/v1` | Done |
| Notes CRUD APIs | Done |
| express-validator | Done |
| Global error handling | Done |
| Swagger documentation | Done — `/api-docs` |
| Environment variables | Done |
| Modular architecture | Done |
| React + Vite frontend | Done |
| Register / Login / Dashboard | Done |
| Protected routes | Done |
| Notes CRUD UI | Done |
| Success & error messages | Done |
| README | Done |
| Postman collection | Done |
| Scalability note | Done — `SCALABILITY.md` |

## Tech stack

| Layer    | Technologies |
|----------|--------------|
| Backend  | Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Helmet, rate limiting |
| Frontend | React, Vite, React Router |
| Docs     | Swagger UI, Postman |

## Project structure

```
backend-assignment/
├── backend/src/          # API (config, controllers, middleware, models, routes, validators)
├── frontend/src/         # React app
├── postman/              # Postman collection
├── docker-compose.yml    # Local MongoDB
├── SECURITY.md           # Security practices
├── SCALABILITY.md        # Scaling notes
└── README.md
```

## Prerequisites

- Node.js 18+
- MongoDB (choose one):
  - `docker compose up -d` (recommended)
  - Local MongoDB on port 27017
  - `USE_MEMORY_DB=true` in `backend/.env` (dev only, no install)

## Setup

### 1. MongoDB (optional if using memory DB)

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

- API: http://localhost:5000  
- Swagger: http://localhost:5000/api-docs  

### 3. Admin user

**Option A — auto-bootstrap (dev):** Set in `backend/.env`:

```env
BOOTSTRAP_ADMIN_EMAIL=admin@example.com
BOOTSTRAP_ADMIN_PASSWORD=AdminPass123
```

**Option B — seed script (requires real MongoDB, `USE_MEMORY_DB=false`):**

```bash
npm run seed:admin -- admin@example.com AdminPass123 "Admin User"
```

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

- App: http://localhost:5173  

## Environment variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection | `mongodb://127.0.0.1:27017/notes_app` |
| `JWT_SECRET` | JWT signing secret (required) | — |
| `JWT_EXPIRES_IN` | Token expiry | `7d` |
| `NODE_ENV` | `development` / `production` | `development` |
| `USE_MEMORY_DB` | Embedded MongoDB (dev only) | `false` |
| `CLIENT_URL` | Allowed CORS origin(s), comma-separated | `http://localhost:5173` |
| `API_URL` | Swagger server URL | `http://localhost:5000` |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | API base URL (empty = use Vite proxy in dev) |

## API endpoints (`/api/v1`)

### Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | No | Register (always creates `user` role) |
| POST | `/auth/login` | No | Login |
| GET | `/auth/me` | Yes | Current user |

### Notes

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/notes` | Yes | List notes (own; admin sees all) |
| GET | `/notes/:id` | Yes | Get one note |
| POST | `/notes` | Yes | Create note |
| PUT | `/notes/:id` | Yes | Update note (owner or admin) |
| DELETE | `/notes/:id` | Yes | Delete note (owner or admin) |

### Admin (admin role only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/users` | List all users |
| PATCH | `/admin/users/:id/role` | Set role (`user` or `admin`) |

Send JWT: `Authorization: Bearer <token>`

## Roles

- **user** — CRUD on own notes only  
- **admin** — View and manage all notes; manage user roles via admin API  

## Testing with Postman

Import `postman/Notes-API.postman_collection.json`.

1. Run **Register** or **Login** (token is saved automatically).  
2. Use **Notes** requests.  
3. For admin flows: seed an admin, login, then use **Admin** folder.

## Production build

```bash
cd frontend && npm run build
cd backend && NODE_ENV=production npm start
```

Set `VITE_API_URL` to your backend URL when building the frontend.

## Security

See [SECURITY.md](./SECURITY.md) for details on auth, RBAC, rate limiting, and production recommendations.

## License

MIT
