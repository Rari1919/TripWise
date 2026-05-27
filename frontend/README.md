# TripWise Frontend (Assignments 3 + 4)

TripWise is a travel planning app for the university assignment. The frontend keeps the Bronze trip planning UI and now connects to the Assignment 3 backend for persisted trips, demo login, role-based permissions, and real-time chat.

## Bronze Coverage
- Home presentation view with logo, app name, tagline, and description
- Trip master-detail with full CRUD
- Paginated table (`5` items/page)
- Validation for all required trip fields
- Clean React components, pages, context, utilities, and styles

## Silver Coverage
- Demo login page for persisted admin and normal users
- Role-based UI behavior: normal users have restricted permissions
- Real-time chat page using Socket.IO
- Chat requires the backend WebSocket server
- Playwright end-to-end scenarios for key features
- Cookie-based monitoring for:
  - user activity (`tw_last_route`, `tw_last_activity`, `tw_last_action`)
  - user preference (`tw_pref_status`)

## Assignment 4 Coverage
- Secure login form with username, password, and MFA code.
- Register page for new normal USER accounts.
- Password recovery page with reset token flow.
- JWT token is stored in `sessionStorage` and sent as `Authorization: Bearer ...`.
- Frontend logs users out automatically after inactivity.
- Role-based UI hides actions that the current user cannot perform.
- HTTPS development mode is available for LAN testing.

## Tech Stack
- React + Vite
- React Router
- Context + Reducer (client RAM only)
- Vitest + React Testing Library
- Playwright
- Socket.IO Client

## Run Locally
```bash
npm install
npm run dev
```

## Connect To A Remote Backend
Create a `.env` file in `frontend/` and point it to the machine running the backend:

```bash
VITE_API_URL=http://SERVER_IP:8080/api
```

For cloud deploys that expose a backend origin without `/api`, use:

```bash
VITE_API_ORIGIN=https://your-backend.example.com
```

For Assignment 3, run the frontend from another real or virtual machine with:

```bash
npm run dev -- --host 0.0.0.0
```

## Assignment 4 HTTPS LAN Demo
Start the backend with HTTPS first, then start the frontend with the backend IP:

```powershell
cd D:\TripWise\backend
$env:HTTPS="true"
$env:JWT_SECRET="change-this-lab-secret"
npm.cmd run dev
```

In a second terminal:

```powershell
cd D:\TripWise\frontend
$env:HTTPS="true"
$env:VITE_API_URL="https://SERVER_IP:8080/api"
npm.cmd run dev -- --host 0.0.0.0 --port 5173
```

Open the app from another device on the same LAN:

```text
https://SERVER_IP:5173
```

If the browser blocks the self-signed certificate, first open `https://SERVER_IP:8080/api/health` and accept the backend certificate, then reload the frontend.

Login demo accounts:
- Admin: `admin` / `admin123` / MFA `123456`
- Normal user: `user` / `user123` / MFA `654321`

To show chat with two users, open the site in two browsers or one normal window plus one incognito window, log in with different demo users, then open `/chat`.

## Offline Mode
- The app registers a service worker (`public/sw.js`) to cache the app shell and visited assets.
- Offline support is best verified after one full online load, then switching network to offline.
- For stable offline testing, use production preview:

```bash
npm run build
npm run preview
```

## Run Unit Tests
```bash
npm run test
```

## Run E2E Tests
```bash
npx playwright install
npm run test:e2e
```
