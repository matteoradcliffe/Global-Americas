CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firebase_uid TEXT UNIQUE,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'editor', 'viewer')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS datasets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL UNIQUE,
  summary TEXT,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  legacy_source_edit_url TEXT,
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dataset_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_id UUID NOT NULL REFERENCES datasets(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('data', 'image', 'pdf', 'attachment')),
  storage_provider TEXT NOT NULL CHECK (storage_provider IN ('gcs', 'external_url')),
  bucket_name TEXT,
  object_path TEXT,
  external_url TEXT,
  public_url TEXT,
  original_filename TEXT NOT NULL,
  mime_type TEXT,
  byte_size BIGINT,
  checksum_sha256 TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS dataset_files_dataset_id_idx ON dataset_files(dataset_id);
CREATE INDEX IF NOT EXISTS dataset_files_kind_idx ON dataset_files(kind);

CREATE TABLE IF NOT EXISTS dataset_columns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_id UUID NOT NULL REFERENCES datasets(id) ON DELETE CASCADE,
  dataset_file_id UUID NOT NULL REFERENCES dataset_files(id) ON DELETE CASCADE,
  ordinal_position INTEGER NOT NULL,
  column_name TEXT NOT NULL,
  normalized_name TEXT NOT NULL,
  inferred_type TEXT NOT NULL DEFAULT 'text',
  description TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(dataset_file_id, ordinal_position)
);

CREATE INDEX IF NOT EXISTS dataset_columns_dataset_id_idx ON dataset_columns(dataset_id);

CREATE TABLE IF NOT EXISTS dataset_preview_rows (
  id BIGSERIAL PRIMARY KEY,
  dataset_file_id UUID NOT NULL REFERENCES dataset_files(id) ON DELETE CASCADE,
  row_index INTEGER NOT NULL,
  row_data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(dataset_file_id, row_index)
);

CREATE INDEX IF NOT EXISTS dataset_preview_rows_dataset_file_id_idx ON dataset_preview_rows(dataset_file_id);

CREATE TABLE IF NOT EXISTS tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dataset_tags (
  dataset_id UUID NOT NULL REFERENCES datasets(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (dataset_id, tag_id)
);

CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT,
  body_markdown TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at TIMESTAMPTZ,
  author_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS blog_post_tags (
  blog_post_id UUID NOT NULL REFERENCES blog_posts(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (blog_post_id, tag_id)
);

CREATE TABLE IF NOT EXISTS site_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  body_markdown TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  updated_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE VIEW llm_dataset_catalog_v AS
SELECT
  d.id,
  d.slug,
  d.title,
  d.summary,
  d.description,
  d.status,
  d.legacy_source_edit_url,
  ARRAY_REMOVE(ARRAY_AGG(DISTINCT t.label), NULL) AS tags,
  MAX(CASE WHEN df.kind = 'image' AND df.is_primary THEN COALESCE(df.public_url, df.external_url) END) AS image_url,
  MAX(CASE WHEN df.kind = 'data' AND df.is_primary THEN COALESCE(df.public_url, df.external_url) END) AS primary_data_url,
  d.created_at,
  d.updated_at
FROM datasets d
LEFT JOIN dataset_files df ON df.dataset_id = d.id
LEFT JOIN dataset_tags dt ON dt.dataset_id = d.id
LEFT JOIN tags t ON t.id = dt.tag_id
GROUP BY d.id;

CREATE OR REPLACE VIEW llm_blog_posts_v AS
SELECT
  bp.id,
  bp.slug,
  bp.title,
  bp.summary,
  bp.status,
  bp.published_at,
  ARRAY_REMOVE(ARRAY_AGG(DISTINCT t.label), NULL) AS tags,
  bp.created_at,
  bp.updated_at
FROM blog_posts bp
LEFT JOIN blog_post_tags bpt ON bpt.blog_post_id = bp.id
LEFT JOIN tags t ON t.id = bpt.tag_id
GROUP BY bp.id;
