# TripWise

TripWise is a full-stack travel planning application for creating, organizing, and managing trips. It combines a React interface with an authenticated Node.js API, persistent trip data, role-based access, real-time chat, password recovery, offline support, and cloud deployment configuration.

## Features

- Create, view, edit, and delete trips
- Search, filter, and paginate trips
- View trip statistics
- Register users and sign in with username, password, and MFA code
- Authenticate with JWT access tokens and server-side sessions
- Recover passwords with short-lived reset tokens
- Restrict trip, chat, and user actions by roles and permissions
- Chat in real time over Socket.IO
- Monitor activity and status preferences with browser cookies
- Use the app offline after the service worker caches the app shell
- Run locally over HTTP/HTTPS or deploy to Render

## Demo accounts

| Role | Username | Password | MFA code |
|---|---|---|---|
| Admin | `admin` | `admin123` | `123456` |
| User | `user` | `user123` | `654321` |

These accounts are intended for demonstration and local development only.

## Technology

- **Frontend:** React 18, React Router, Vite, Context API
- **Backend:** Node.js, Express
- **Databases:** SQLite locally; PostgreSQL on Render
- **Data access:** Sequelize ORM
- **Authentication:** bcrypt, JWT, server-side sessions
- **Real-time:** Socket.IO
- **Chat storage:** LowDB/JSON document store
- **Testing:** Vitest, Supertest, React Testing Library, Playwright
- **Deployment:** Render Blueprint

## Project structure

```text
TripWise/
├── backend/
│   ├── src/
│   │   ├── controllers/       # HTTP request handlers
│   │   ├── routes/            # REST route definitions
│   │   ├── services/          # Authentication and trip business logic
│   │   ├── repository/        # Data access and queries
│   │   ├── models/            # Sequelize models and associations
│   │   ├── database/          # SQLite/Postgres initialization
│   │   ├── middleware/        # Authorization and request middleware
│   │   ├── chat/              # Chat store and Socket.IO setup
│   │   ├── validation/        # Request validation
│   │   └── server.js          # HTTP/HTTPS server entry point
│   ├── tests/                 # Backend API tests
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── api/               # Backend API and auth storage
│   │   ├── components/        # Shared UI components
│   │   ├── context/           # Auth and trip state
│   │   ├── pages/             # Routed application screens
│   │   ├── styles/            # Application CSS
│   │   ├── tests/             # Unit/component tests
│   │   └── utils/             # Service worker and helper utilities
│   ├── e2e/                   # Playwright browser tests
│   └── package.json
├── render.yaml                # Render API, frontend, and database blueprint
└── DEPLOYMENT.md
```

## How it fits together

The React application is routed through `frontend/src/App.jsx` and connects to the API through modules in `frontend/src/api`. `TripsContext` and `AuthContext` coordinate frontend state, while React Router selects trip, authentication, recovery, and chat pages.

The backend starts in `backend/src/server.js`, initializes Sequelize and the chat store, and attaches Socket.IO to the HTTP or HTTPS server. Express routes under `/api/trips`, `/api/auth`, and `/api/chat` delegate to controllers and services backed by Sequelize models or the LowDB chat store.

## Getting started

### Prerequisites

- Node.js 18 or later
- npm

### 1. Start the backend

```bash
cd backend
npm install
npm run dev
```

The API listens on `http://localhost:8080` by default.

Useful endpoints:

- `GET /api/health`
- `GET /api/trips?page=1&limit=5`
- `GET /api/trips/stats`
- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/chat/messages`

### 2. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

To connect the frontend to a separate or remote backend, copy the example environment file:

```bash
cp .env.example .env
```

Configure one of these variables:

```dotenv
# Full API URL, including /api
VITE_API_URL=http://SERVER_IP:8080/api

# Backend origin for cloud deployments
VITE_API_ORIGIN=https://your-api.example.com
```

Set `JWT_SECRET` before starting the backend with authentication:

```bash
JWT_SECRET=change-this-lab-secret npm run dev
```

## Optional HTTPS/LAN mode

The backend can generate a self-signed certificate for a local LAN demonstration:

```powershell
cd backend
$env:HTTPS="true"
$env:JWT_SECRET="change-this-lab-secret"
npm run dev
```

Start the Vite frontend on HTTPS and expose it to the LAN:

```powershell
cd frontend
$env:HTTPS="true"
$env:VITE_API_URL="https://SERVER_IP:8080/api"
npm run dev -- --host 0.0.0.0 --port 5173
```

A browser may require you to accept both self-signed certificates because they are for local demonstrations, not public trust.

## Testing

### Backend tests

```bash
cd backend
npm test
```

The Vitest and Supertest suite covers trip API behavior and runs with coverage.

### Frontend unit tests

```bash
cd frontend
npm test
```

### Playwright end-to-end tests

```bash
cd frontend
npx playwright install
npm run test:e2e
```

## Production build

```bash
cd frontend
npm run build
npm run preview
```

The production build is written to `frontend/dist`.

## Render deployment

The repository includes `render.yaml`, which provisions:

- `tripwise-api` — Node.js backend
- `tripwise-web` — Vite static site
- `tripwise-db` — Postgres database

In Render:

1. Select **New > Blueprint**.
2. Connect this GitHub repository.
3. Choose `render.yaml` and apply the blueprint.
4. Open the frontend and backend URLs shown in the Render dashboard.

The backend health endpoint is `/api/health`. See `DEPLOYMENT.md` for demo, HTTPS, persistence, and free-tier notes.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Check backend health |
| `GET` | `/api/trips` | List trips with pagination, search, and filters |
| `GET` | `/api/trips/stats` | Return trip statistics |
| `GET` | `/api/trips/:id` | Fetch one trip |
| `POST` | `/api/trips` | Create a trip |
| `PUT` | `/api/trips/:id` | Update a trip |
| `DELETE` | `/api/trips/:id` | Delete a trip |
| `POST` | `/api/auth/register` | Register a normal user |
| `POST` | `/api/auth/login` | Log in with MFA verification |
| `POST` | `/api/auth/logout` | Revoke the current session |
| `GET` | `/api/auth/me` | Return the current authenticated user |
| `GET` | `/api/chat/messages` | Fetch chat history |

## Notes

- SQLite is used for local relational data.
- PostgreSQL is selected when `DATABASE_URL` is available.
- Chat messages are stored separately in `backend/data/chat-messages.json` or a local JSON-backed store and may not survive a stateless redeploy.
- Demo credentials and reset-token behavior are for academic/lab use, not production security.
