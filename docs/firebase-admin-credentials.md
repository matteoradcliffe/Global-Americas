# Firebase Admin Credentials Setup

The backend migration scripts need Firebase Admin credentials before they can read Firestore and Firebase Storage metadata.

This migration may also need a separate Google Cloud service account for Cloud SQL and GCS if those resources live in a different project.

## Why this is needed

These scripts depend on privileged server-side access:
- [migrateFirestore.ts](../backend/scripts/migrateFirestore.ts)
- [migrateStorage.ts](../backend/scripts/migrateStorage.ts)

They do not use the frontend Firebase API key.

## Credential split

There are usually two credential concerns:

1. Firebase Admin credentials for the Firebase project
2. Backend/GCP credentials for the deployment project

Firebase Admin credentials need access to:
- Firestore / Datastore
- Firebase Authentication admin verification
- Cloud Storage object read access for the source Firebase Storage bucket

Backend/GCP credentials need access to:
- Cloud SQL Client
- Cloud SQL Admin API enabled in the deployment project
- Storage Object Admin for the destination GCS bucket

## How to obtain them

For Firebase Admin:

1. Open Google Cloud Console for your Firebase project
2. Go to **IAM & Admin**
3. Go to **Service Accounts**
4. Create or select a service account for Firebase Admin and migration reads
5. Grant the needed Firebase/Firestore/Storage read permissions
6. Create a JSON key and download it securely

For the backend deployment project:

1. Open Google Cloud Console for your deployment GCP project
2. Go to **IAM & Admin**
3. Go to **Service Accounts**
4. Create or select a service account for backend runtime and Cloud SQL/GCS work
5. Grant at least:
   - Cloud SQL Client
   - Storage Object Admin for the destination GCS bucket
6. Enable the Cloud SQL Admin API if it is not already enabled
7. Create a JSON key and download it securely

## How to use them locally

Point the backend env at the backend/GCP file:

```env
GOOGLE_APPLICATION_CREDENTIALS=C:\absolute\path\to\backend-service-account.json
```

If source Firebase Storage needs different credentials, also set:

```env
SOURCE_GOOGLE_APPLICATION_CREDENTIALS=C:\absolute\path\to\source-firebase-service-account.json
```

And populate Firebase Admin values from the Firebase Admin JSON:

```env
FIREBASE_PROJECT_ID=<firebase-project-id>
FIREBASE_CLIENT_EMAIL=<firebase-admin-client-email>
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

## Practical note

If Firebase Admin and Cloud SQL live in different projects:
- use `FIREBASE_*` for Firebase admin access
- use `GOOGLE_APPLICATION_CREDENTIALS` for Cloud SQL and destination GCS access
- use `SOURCE_GOOGLE_APPLICATION_CREDENTIALS` when source-bucket access differs from destination-bucket access

## Important

- Do not commit service account JSON files into the repo
- Do not paste raw private keys into source files
- For production, store secrets in Secret Manager

## Next commands

See [first-run-checklist.md](first-run-checklist.md) for the local run sequence after credentials are ready.
