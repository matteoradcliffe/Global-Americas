# Firebase to Google Cloud + PostgreSQL Migration

## Current Audit

### Framework and runtime
- Frontend: Vite + React + TypeScript + MUI
- Current deployment shape in repo: frontend-only application
- Existing backend/API layer: none

### Firebase services currently used
- Firebase Authentication
  - Email/password admin login in `frontend/src/components/AdminLogin/AdminLogin.tsx`
- Firestore
  - `datasets` collection for dataset metadata
  - `messages` collection in demo utility page
  - `/dev` or `/prod` namespaced collection access via `getDocumentRef()` in demo code
- Firebase Storage
  - Dataset preview images uploaded to `dev/dataset_images/<filename>`
- Firebase Hosting / Cloud Functions / Realtime Database
  - Not present in this repository

### Current Firestore models

#### `datasets`
- Document id: currently dataset title
- Fields observed in code:
  - `title`
  - `description`
  - `imagePath`
  - `fileName`
  - `imageFileName`
  - `edit_link`
  - `link`

#### `messages`
- Demo/testing only
- Fields observed:
  - `message`

#### `/dev` or `/prod` document namespace
- Demo/testing only via `getDocumentRef("test")`
- Field observed:
  - `data`

### Firebase-dependent pages/components
- `frontend/src/components/AdminLogin/AdminLogin.tsx`
  - Firebase Auth sign-in
- `frontend/src/pages/DatasetListPage/DatasetListPage.tsx`
  - Firestore dataset listing and delete
- `frontend/src/components/DatasetForm/DatasetForm.tsx`
  - Firestore create/update, Storage image upload
- `frontend/src/components/DatasetListCard/DatasetListCard.tsx`
  - Firebase Storage image URL lookup
- `frontend/src/components/DatasetCardHeader/DatasetCardHeader.tsx`
  - Firestore dataset listing
- `frontend/src/components/DatasetCard/DatasetCard.tsx`
  - Firestore dataset link lookup
- `frontend/src/pages/DatasetViewerPage/DatasetViewerPage.tsx`
  - Firebase Auth logout state
- `frontend/src/pages/Demo/Demo.tsx`
  - Firestore demo reads
- `frontend/src/writeLink.tsx`
  - Firestore demo writes

### Current admin workflow
- Admin logs in with Firebase Auth email/password
- Admin uploads or edits dataset metadata in a modal form
- Dataset records are written directly from the browser to Firestore
- Image files are uploaded directly from the browser to Firebase Storage
- Dataset content preview is loaded from an external published CSV URL (`link`)
- There is no backend approval or validation layer
- There is no CMS for blog posts or homepage/static content in the current repo

### Migration complexity
- Moderate application complexity
- Low codebase size
- Medium migration scope because there is no backend today, so the migration requires:
  - creating the backend/API layer
  - replacing frontend data access
  - adding new schema for content not currently modeled in the repo
  - providing migration scripts for existing Firestore and Storage data

## Target Architecture

### Core services
- Frontend: Vite/React hosted on Firebase Hosting or Cloud Run static hosting
- Backend API: Node.js + TypeScript service on Google Cloud Run
- Database: Cloud SQL for PostgreSQL
- File/object storage: Google Cloud Storage
- Admin authentication: Firebase Authentication, with backend verification via Firebase Admin SDK

### Architectural decisions
- Frontend never connects directly to Cloud SQL
- Public reads go through backend REST APIs
- Admin mutations go through authenticated backend REST APIs
- Structured metadata lives in PostgreSQL
- Files live in GCS, referenced by metadata rows in PostgreSQL
- Existing external CSV sources are supported during migration, then can be replaced by uploaded GCS-backed files over time
- Future text-to-SQL should target approved views rather than base tables directly

### Environment-specific values
- GCP project id: set per deployment environment
- Cloud SQL instance id: set per deployment environment
- Cloud SQL zone/region: set per deployment environment
- PostgreSQL database name: set per deployment environment
- Cloud Storage bucket: set per deployment environment
- Admin allowlist: set per deployment environment
- Frontend hosting choice: Firebase Hosting or another Google-hosted static option

### Phase 1 source-of-truth decision
- Best current choice: keep existing external CSV links live for migrated legacy datasets in phase 1
- Best current choice for all new uploads: store in GCS and reference from PostgreSQL
- Reasoning: this minimizes user-facing risk while still moving the data model and admin workflow to the new architecture

## Relational Schema

See `backend/db/schema.sql`.

Key tables:
- `users`
- `datasets`
- `dataset_files`
- `dataset_columns`
- `dataset_preview_rows`
- `blog_posts`
- `site_content`
- `tags`
- `dataset_tags`
- `blog_post_tags`

Key read-only views for future text-to-SQL:
- `llm_dataset_catalog_v`
- `llm_blog_posts_v`

## Backend API

Public:
- `GET /healthz`
- `GET /api/datasets`
- `GET /api/datasets/:idOrSlug`
- `GET /api/datasets/:idOrSlug/preview`
- `GET /api/blog-posts`
- `GET /api/blog-posts/:slug`
- `GET /api/site-content`
- `GET /api/site-content/:key`

Admin:
- `GET /api/admin/me`
- `GET /api/admin/datasets`
- `POST /api/admin/datasets`
- `PUT /api/admin/datasets/:id`
- `DELETE /api/admin/datasets/:id`
- `GET /api/admin/blog-posts`
- `POST /api/admin/blog-posts`
- `PUT /api/admin/blog-posts/:id`
- `DELETE /api/admin/blog-posts/:id`
- `GET /api/admin/site-content`
- `PUT /api/admin/site-content/:id`

## Migration Sequence

1. Create PostgreSQL schema and backend service.
2. Configure Firebase Auth verification in backend.
3. Add GCS storage integration and dataset preview service.
4. Refactor frontend to call backend APIs for reads/writes.
5. Introduce admin dashboard for datasets, blog posts, and site content.
6. Run Firestore-to-Postgres migration script.
7. Run Firebase Storage-to-GCS migration script.
8. Verify parity and retire frontend Firestore/Storage dependencies.

## Risks and Assumptions

- The repo does not contain the homepage/blog UI described in the brief, so those are implemented as backend-managed content plus admin-editing support, not full public page rewrites.
- Existing dataset content appears to come from external CSV links, not uploaded structured tables.
- Future text-to-SQL over full dataset contents may require additional ingestion into dedicated query tables or a warehouse if datasets grow large or heterogeneous.
- Admin authorization currently relies on Firebase Auth; backend role assignment should be controlled by an allowlist or synced user records.
- Local execution surfaced a real credential split:
  - the provided Firebase Admin JSON can belong to a different project than the target Cloud SQL instance
  - the target Cloud SQL instance can live in a separate deployment project
  - onboarding and deployment should treat Firebase Admin and backend GCP credentials as separate unless cross-project IAM is set up intentionally
- Local execution also validated the next detail:
  - Firestore metadata migration can use `FIREBASE_*`
  - Cloud SQL and destination GCS writes should use `GOOGLE_APPLICATION_CREDENTIALS`
  - source Firebase Storage reads may need a separate `SOURCE_GOOGLE_APPLICATION_CREDENTIALS` when buckets and IAM are split across projects
  - source storage migration should tolerate partial legacy-object failures, because billing or object-level access issues can affect only a subset of old files
