# Mildred Kuria Portfolio

A multi-page portfolio and admin dashboard. The FastAPI backend is the only application layer that accesses Supabase; the browser communicates with it through the shared frontend API client.

## 1. Configure Supabase

Create a Supabase project, then run these files in order in its SQL editor:

1. `database/schema.sql`
2. `database/seed.sql`
3. `database/policies.sql`
4. `database/storage.sql`

Create the administrator account in Supabase Authentication. Add that account's email to `ADMIN_EMAILS` in `backend/.env`. The backend checks both the Supabase session and this allowlist before permitting admin operations.

Copy `backend/.env.example` to `backend/.env` and set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `ADMIN_EMAILS`. Keep the service-role key private; it bypasses Supabase row-level policies and is used only by the backend. The `.env` file is gitignored.

For contact notifications and automatic replies, configure a Resend API key, a verified sender address, and `CONTACT_EMAIL`. Email delivery is optional; contact form submissions are still saved without it.

## 2. Start the Backend

From the workspace root, install the Python requirements:

```powershell
py -m pip install -r backend/requirements.txt
```

Then start FastAPI from the `backend` directory:

```powershell
Set-Location backend
py -m uvicorn app.main:app --reload
```

The API is available at `http://127.0.0.1:8000`; interactive documentation is at `/docs`, and the health check is `/health`.

## 3. Start the Frontend

In a second terminal at the workspace root:

```powershell
npm install
npm run dev
```

Vite serves all public and admin pages from `frontend/` and proxies `/api` to FastAPI on port `8000`. Run `npm run build` to generate the deployable static site in `dist/`.

## Admin and Media

Sign in at `/admin/login.html` with the Supabase administrator account. Projects, skills, certificates, achievements, profile details, and contact messages are managed from the dashboard. Uploaded media is stored in the dedicated Supabase Storage buckets; the portfolio stores only public asset URLs.

Public routes only expose published portfolio content. Admin list, write, inbox, and upload operations require a valid Supabase access token and an email in `ADMIN_EMAILS`. Contact submissions include a honeypot field and are rate-limited per IP.

## Tests

```powershell
Set-Location backend
py -m unittest discover -s tests -v
```

## Deployment

Deploy the frontend from the workspace root using `vercel.json`. Deploy the backend separately with `backend/` as its Vercel project root and configure the backend environment variables there. Set `VITE_API_BASE_URL` in the frontend deployment to the deployed backend's `/api` URL, and set `FRONTEND_ORIGINS` in the backend deployment to the frontend origin.
