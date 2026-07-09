# First Run Checklist

This is the shortest path from "Cloud SQL exists" to "the migrated app is running locally."

## 1. Confirm your environment values

- GCP project: `<gcp-project-id>`
- Cloud SQL instance id: `<cloud-sql-instance-id>`
- Cloud SQL region: `<cloud-sql-region>`
- PostgreSQL database: `<database-name>`
- DB user: `<db-user>`
- DB password: stored locally or in Secret Manager, not in git
- GCS bucket: `<gcs-bucket-name>`
- Local frontend URL: `http://localhost:5173`
- Local backend URL: `http://localhost:8080`

## 2. Create the Postgres database if needed

If your application database does not exist yet, create it from a SQL client connected to the instance:

```sql
CREATE DATABASE <database-name>;
```

Helper file:
- [create_database.sql](../backend/db/create_database.sql)

## 3. Start the Cloud SQL Auth Proxy

Use the Cloud SQL connection name:

`<gcp-project-id>:<cloud-sql-region>:<cloud-sql-instance-id>`

Typical command:

```bash
cloud-sql-proxy <gcp-project-id>:<cloud-sql-region>:<cloud-sql-instance-id> --port 5432
```

Important:
- The proxy must authenticate with a service account that can access your deployment project
- If Firebase Admin and Cloud SQL live in different projects, use separate credentials
- If you see a `SERVICE_DISABLED` error, enable the Cloud SQL Admin API in the credential-owning project

## 4. Create `backend/.env`

Use:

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

## 5. Verify database connectivity

From `backend`:

```bash
npm install
npm run db:check
```

Expected result:
- connection succeeds
- database name prints as your configured application database
- `datasets table does not exist yet` is okay before schema init

## 6. Initialize schema and bootstrap content

From `backend`:

```bash
npm run db:init
npm run db:seed
```

## 7. Start the backend

From `backend`:

```bash
npm run dev
```

Backend should now be available at:
- `http://localhost:8080`
- `http://localhost:8080/healthz`

## 8. Create `frontend/.env`

Use:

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

## 9. Start the frontend

From `frontend`:

```bash
npm install
npm run dev
```

Frontend should now be available at:
- `http://localhost:5173`

## 10. Smoke test the migrated stack

Check these in order:

1. Open `http://localhost:8080/healthz`
2. Open `http://localhost:5173`
3. Confirm homepage renders
4. Confirm homepage content appears
5. Confirm `/blog` renders
6. Confirm admin login page renders
7. Confirm datasets appear via backend or the temporary fallback path

## 11. Run migration scripts when ready

Only after backend, DB, Firebase Admin, and GCS access are all confirmed:

```bash
cd backend
npm run migrate:firebase
npm run migrate:storage
```

## If something fails

Check in this order:

1. Cloud SQL Auth Proxy is running
2. `DATABASE_URL` points to `127.0.0.1:5432/<database-name>`
3. Firebase Admin credentials are valid
4. `GOOGLE_APPLICATION_CREDENTIALS` points to a readable service account file
5. The configured GCS bucket exists and the service account can access it
6. If the proxy log shows `Cloud SQL Admin API has not been used` or `SERVICE_DISABLED`, enable `sqladmin.googleapis.com`
7. If `migrate:storage` fails on source-bucket reads, provide source-bucket access or set `SOURCE_GOOGLE_APPLICATION_CREDENTIALS`
