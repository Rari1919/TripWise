# TripWise Cloud Deployment

Use Render for the fastest free deployment of both parts of this project.

Official docs checked:
- Render web services, static sites, and Postgres databases can run on free instances.
- Render web services and static sites are public on `onrender.com` URLs and include managed TLS.
- Render TLS docs say certificates are free, auto-renewed, and issued using Let's Encrypt and Google Trust Services.
- Render free web services spin down after 15 minutes of no traffic, so the first request can be slow.
- Render free Postgres databases expire 30 days after creation.

## 1. Push To GitHub

Create a GitHub repository and push this project root. Do not upload `node_modules`, local logs, `.env`, or SQLite files; `.gitignore` is already set up for that.

## 2. Deploy With Render Blueprint

1. Open Render.
2. New > Blueprint.
3. Connect the GitHub repo.
4. Select the repo containing `render.yaml`.
5. Apply the blueprint.

Render should create:
- `tripwise-api`: Node backend web service
- `tripwise-web`: React/Vite static frontend
- `tripwise-db`: Postgres database for deployed trip/auth data

The frontend gets `VITE_API_ORIGIN` from the backend service automatically and builds API calls like:

```text
https://tripwise-api.onrender.com/api
```

## 3. Required URLs To Show

After deployment, collect:

```text
Frontend:
https://tripwise-web.onrender.com

Backend health:
https://tripwise-api.onrender.com/api/health
```

If Render adds a suffix to either service name, use the exact URLs shown in the Render dashboard.

The backend uses SQLite locally. On Render it uses `DATABASE_URL` from `tripwise-db`, so add/edit/delete trip data survives backend sleep/redeploys while the free database is active.

## 4. Demo Login

```text
Admin: admin / admin123 / 123456
User:  user  / user123  / 654321
```

Show:
- frontend URL opens from any network
- backend `/api/health` returns `{"status":"ok"}`
- login works
- add/edit/delete trips works
- chat connects
- browser padlock shows HTTPS

## 5. Let's Encrypt Proof

In the browser:

1. Open the frontend HTTPS URL.
2. Click the padlock / site settings icon.
3. Open certificate details.
4. Show HTTPS is active.

Render may issue through Let's Encrypt or Google Trust Services depending on the domain/certificate path. If your teacher strictly needs a certificate whose issuer says "Let's Encrypt", add a custom domain to Render or use Netlify for the frontend, because Netlify documents free Let's Encrypt HTTPS for custom domains.

## 6. Free-Tier Notes

Render Free web services can sleep after inactivity. If the app appears slow during lecture, open the backend health URL first and wait for it to wake up.

Chat JSON is still stored on the backend filesystem, so chat messages can reset after redeploys or sleep. Trips, users, roles, sessions, and password reset tokens use Postgres in the deployed app.

The free Postgres database lasts 30 days. Create the Render deployment close to the lecture date, or upgrade/export before it expires.
