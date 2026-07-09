# Google Cloud Deployment

## Services

- Frontend: Firebase Hosting
- Backend: Cloud Run
- Database: Cloud SQL for PostgreSQL
- File storage: Cloud Storage
- Auth: Firebase Authentication

## Deployment variables

Set these per environment:

- GCP project id: `<gcp-project-id>`
- Cloud SQL instance id: `<cloud-sql-instance-id>`
- Cloud SQL zone: `<cloud-sql-zone>`
- Cloud Run region: `<cloud-run-region>`
- Application database name: `<database-name>`
- Cloud SQL username: `<db-user>`
- Cloud SQL password: store in Secret Manager, do not commit it
- Cloud Storage bucket: `<gcs-bucket-name>`
- Admin allowlist: `admin1@example.edu,admin2@example.edu`

## Environment variables

### Frontend

Use `frontend/.env.example` as the template.

Required:
- `VITE_API_BASE_URL`
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

### Backend

Use `backend/.env.example` as the template.

Required:
- `DATABASE_URL`
- `GCS_BUCKET`
- `GOOGLE_APPLICATION_CREDENTIALS` in local/dev environments
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`
- `ADMIN_EMAIL_ALLOWLIST`
- `CORS_ORIGIN`

Example local/dev connection string:

- `postgres://<db-user>:<db-password>@localhost:5432/<database-name>`

Recommended Cloud Run connection string pattern using the Cloud SQL Unix socket:

- `postgresql://<db-user>:<db-password>@/<database-name>?host=/cloudsql/<gcp-project-id>:<cloud-run-region>:<cloud-sql-instance-id>`

## Provisioning sequence

1. Create a Cloud SQL PostgreSQL instance
2. Create a database and application user
3. Create a Cloud Storage bucket for uploaded assets
4. Create a service account for Cloud Run with:
   - Cloud SQL Client
   - Storage Object Admin
   - Secret Manager Secret Accessor
5. Enable the Cloud SQL Admin API in the deployment project
6. Store backend secrets in Secret Manager
7. Deploy the backend to Cloud Run
8. Apply the schema with `npm run db:init` from a trusted environment or CI/CD job
9. Run:
   - `npm run migrate:firebase`
   - `npm run migrate:storage`
10. Build and deploy the frontend with the backend API URL configured

## Secret Manager setup

Recommended secret names:
- `DATABASE_URL`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`

Example:

```bash
gcloud config set project <gcp-project-id>

echo -n "postgresql://<db-user>:<db-password>@/<database-name>?host=/cloudsql/<gcp-project-id>:<cloud-run-region>:<cloud-sql-instance-id>" | gcloud secrets create DATABASE_URL --data-file=-
echo -n "<firebase-project-id>" | gcloud secrets create FIREBASE_PROJECT_ID --data-file=-
echo -n "<firebase-admin-client-email>" | gcloud secrets create FIREBASE_CLIENT_EMAIL --data-file=-
echo -n "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n" | gcloud secrets create FIREBASE_PRIVATE_KEY --data-file=-
```

## Cloud Run example

```bash
gcloud run deploy global-americas-api \
  --source ./backend \
  --region <cloud-run-region> \
  --allow-unauthenticated \
  --project <gcp-project-id> \
  --add-cloudsql-instances <gcp-project-id>:<cloud-run-region>:<cloud-sql-instance-id> \
  --set-env-vars NODE_ENV=production,GCS_BUCKET=<gcs-bucket-name>,CORS_ORIGIN=https://your-frontend-domain,GOOGLE_CLOUD_PROJECT=<gcp-project-id>,ADMIN_EMAIL_ALLOWLIST=admin1@example.edu,admin2@example.edu \
  --set-secrets DATABASE_URL=projects/<gcp-project-id>/secrets/DATABASE_URL:latest,FIREBASE_PROJECT_ID=projects/<gcp-project-id>/secrets/FIREBASE_PROJECT_ID:latest,FIREBASE_CLIENT_EMAIL=projects/<gcp-project-id>/secrets/FIREBASE_CLIENT_EMAIL:latest,FIREBASE_PRIVATE_KEY=projects/<gcp-project-id>/secrets/FIREBASE_PRIVATE_KEY:latest
```

Replace the placeholder values with your actual deployment identifiers before use.
