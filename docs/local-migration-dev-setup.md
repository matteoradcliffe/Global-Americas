# Local Migration Dev Setup

This guide is for running the in-progress migration locally while using the new backend architecture.

## Current local topology

- Frontend: Vite on `http://localhost:5173`
- Backend API: Node/Express on `http://localhost:8080`
- Database target:
  - local Postgres if available, or
  - Cloud SQL via the Cloud SQL Auth Proxy
- Storage target:
  - your configured GCS bucket
- Auth:
  - Firebase Auth in the frontend
  - Firebase Admin token verification in the backend
  - Auth remains on Firebase during this migration

## Recommended local approach

1. Run the Cloud SQL Auth Proxy locally.
2. Point the backend `DATABASE_URL` at the proxied Postgres instance.
3. Run backend schema init.
4. Run backend bootstrap seed data.
5. Start backend and frontend locally.

## Backend env

Create `backend/.env` from [backend/.env.example](../backend/.env.example).

Recommended dev values:

```env
PORT=8080
NODE_ENV=development
DATABASE_URL=postgres://<db-user>:<db-password>@127.0.0.1:5432/<database-name>
GOOGLE_CLOUD_PROJECT=<gcp-project-id>
GCS_BUCKET=<gcs-bucket-name>
GOOGLE_APPLICATION_CREDENTIALS=C:\absolute\path\to\backend-service-account.json
SOURCE_GOOGLE_APPLICATION_CREDENTIALS=C:\absolute\path\to\source-firebase-service-account.json
FIREBASE_PROJECT_ID=<firebase-project-id>
FIREBASE_CLIENT_EMAIL=<firebase-admin-client-email>
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
ADMIN_EMAIL_ALLOWLIST=admin1@example.edu,admin2@example.edu
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
SOURCE_FIREBASE_STORAGE_BUCKET=<firebase-storage-bucket>
```

## Frontend env

Create `frontend/.env` from [frontend/.env.example](../frontend/.env.example).

Recommended dev values:

```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_FIREBASE_API_KEY=<firebase-web-api-key>
VITE_FIREBASE_AUTH_DOMAIN=<firebase-project-id>.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=<firebase-project-id>
VITE_FIREBASE_STORAGE_BUCKET=<firebase-project-id>.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=<firebase-messaging-sender-id>
VITE_FIREBASE_APP_ID=<firebase-app-id>
VITE_FIREBASE_MEASUREMENT_ID=<firebase-measurement-id>
```

## Cloud SQL Auth Proxy

Use the connection name:

`<gcp-project-id>:<cloud-sql-region>:<cloud-sql-instance-id>`

Typical command:

```bash
cloud-sql-proxy <gcp-project-id>:<cloud-sql-region>:<cloud-sql-instance-id> --port 5432
```

Windows example when using a downloaded proxy binary:

```powershell
.\tools\cloud-sql-proxy.exe --credentials-file C:\absolute\path\to\backend-service-account.json --port 5432 <gcp-project-id>:<cloud-sql-region>:<cloud-sql-instance-id>
```

If you have not created the application database yet:

```sql
CREATE DATABASE <database-name>;
```

## Local run sequence

From `backend`:

```bash
npm install
npm run db:check
npm run db:init
npm run db:seed
npm run dev
```

For a compiled local run after `npm run build`:

```bash
npm run start
```

From `frontend`:

```bash
npm install
npm run dev
```

## Migration scripts

After backend connectivity is working:

```bash
cd backend
npm run migrate:firebase
npm run migrate:storage
```

Use those only after confirming:
- Firebase Admin credentials are valid
- GCS bucket access works
- Cloud SQL schema was applied successfully
- The backend service account has Cloud SQL Client and Storage access in the target GCP project
- The source Firebase bucket can be read either by the backend service account or by `SOURCE_GOOGLE_APPLICATION_CREDENTIALS`

## Current migration behavior

- Frontend prefers the new backend API
- Dataset reads currently include a Firebase fallback during transition
- Blog and site content are served through the migrated backend path
- Admin login still uses Firebase Auth, with backend token verification for admin API routes

## Quick-start companion

If you want the shortest checklist, use [first-run-checklist.md](first-run-checklist.md).
