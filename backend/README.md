# TripWise Backend (Assignments 3 + 4)

This backend implements the Assignment 3 Bronze persistence requirements as a REST API:
- server-side CRUD for `Trip`
- server-side validation
- server-side pagination
- statistics endpoint
- filters for `status`, `destination`, and `search`
- relational SQLite persistence through Sequelize ORM
- separated endpoints/controllers/services/repository
- automated tests with coverage

It also implements the Assignment 3 Silver persistence scope:
- relational database tables for `User`, `Role`, and `Permission`
- many-to-many user-role and role-permission relationships
- demo fullstack login behavior for admin and normal user accounts
- admin has full permissions, normal user has restricted permissions
- real-time chat with WebSockets
- chat history persisted in a NoSQL-style JSON document store through LowDB

## Assignment 4 Security Coverage
- Secure register/login endpoints with hashed passwords using bcrypt.
- MFA-style six-digit verification code required during login.
- JWT access tokens contain the user's roles and permissions.
- Server-side sessions are stored in SQLite and revoked on logout.
- Inactivity timeout invalidates sessions automatically.
- Route-level authorization protects Trip, Chat, and User endpoints.
- Password recovery flow creates a short-lived reset token for lab demo use.
- Optional HTTPS mode uses a generated self-signed development certificate.

## Tech Stack
- Node.js
- Express
- Sequelize ORM
- SQLite relational database
- Socket.IO
- LowDB document store for chat messages
- Vitest
- Supertest

## Run
```bash
npm install
npm run dev
```

Server URL:
`http://localhost:8080`

## Run With HTTPS On LAN
PowerShell example:

```powershell
$env:HTTPS="true"
$env:JWT_SECRET="change-this-lab-secret"
npm.cmd run dev
```

The server listens on `0.0.0.0`, so use the server machine IP from another device:

```text
https://SERVER_IP:8080/api/health
```

Because this is a self-signed lab certificate, the browser may ask you to accept the certificate before the frontend can call the API.

For Assignment 3 client/server testing from separate machines, the backend listens on `0.0.0.0`.
Use the server machine IP in the frontend `.env`:

```bash
VITE_API_URL=http://SERVER_IP:8080/api
```

## Test + Coverage
```bash
npm run test
```

## Main Endpoints
- `GET /api/trips?page=1&limit=5`
- `GET /api/trips?status=ACTIVE&search=Nordic`
- `GET /api/trips/:id`
- `POST /api/trips`
- `PUT /api/trips/:id`
- `DELETE /api/trips/:id`
- `GET /api/trips/stats`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/password-recovery/request`
- `POST /api/auth/password-recovery/reset`
- `GET /api/auth/users`
- `GET /api/chat/messages`

## Demo Users
- Admin: `admin` / `admin123` / MFA `123456`
- Normal user: `user` / `user123` / MFA `654321`

## Notes
- Role and permission data is persisted relationally in SQLite.
- Session and password reset records are persisted relationally in SQLite.
- Chat messages are persisted separately in `data/chat-messages.json` as the NoSQL store for the real-time chat requirement.
- HTTPS uses self-signed certificates for local/LAN lab demonstration, not production certificates.
