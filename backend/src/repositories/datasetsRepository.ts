import { PoolClient } from "pg";
import { pool } from "../db/pool.js";
import { slugify } from "../utils/slugify.js";

export interface DatasetInput {
  title: string;
  summary?: string;
  description?: string;
  status?: "draft" | "published" | "archived";
  legacySourceEditUrl?: string;
  tags?: string[];
}

export interface DatasetFileInput {
  kind: "data" | "image" | "pdf" | "attachment";
  storageProvider: "gcs" | "external_url";
  originalFilename: string;
  bucketName?: string | null;
  objectPath?: string | null;
  externalUrl?: string | null;
  publicUrl?: string | null;
  mimeType?: string | null;
  byteSize?: number | null;
  isPrimary?: boolean;
  metadata?: Record<string, unknown>;
}

async function ensureTags(client: PoolClient, labels: string[]) {
  const tagIds: string[] = [];

  for (const label of labels) {
    const trimmed = label.trim();
    if (!trimmed) {
      continue;
    }

    const result = await client.query<{ id: string }>(
      `
        INSERT INTO tags (slug, label)
        VALUES ($1, $2)
        ON CONFLICT (label)
        DO UPDATE SET label = EXCLUDED.label
        RETURNING id
      `,
      [slugify(trimmed), trimmed],
    );

    tagIds.push(result.rows[0]!.id);
  }

  return tagIds;
}

export async function listDatasets() {
  const result = await pool.query(
    `
      SELECT
        d.id,
        d.slug,
        d.title,
        d.summary,
        d.description,
        d.status,
        d.legacy_source_edit_url AS "legacySourceEditUrl",
        d.created_at AS "createdAt",
        d.updated_at AS "updatedAt",
        COALESCE(ARRAY_REMOVE(ARRAY_AGG(DISTINCT t.label), NULL), ARRAY[]::TEXT[]) AS tags,
        MAX(
          CASE
            WHEN df.kind = 'image' AND df.is_primary THEN
              CASE
                WHEN df.storage_provider = 'gcs' AND df.bucket_name IS NOT NULL AND df.object_path IS NOT NULL
                  THEN 'https://storage.googleapis.com/' || df.bucket_name || '/' || REPLACE(df.object_path, ' ', '%20')
                ELSE COALESCE(df.public_url, df.external_url)
              END
          END
        ) AS "imageUrl",
        MAX(
          CASE
            WHEN df.kind = 'data' AND df.is_primary THEN
              CASE
                WHEN df.storage_provider = 'gcs' AND df.bucket_name IS NOT NULL AND df.object_path IS NOT NULL
                  THEN 'https://storage.googleapis.com/' || df.bucket_name || '/' || REPLACE(df.object_path, ' ', '%20')
                ELSE COALESCE(df.public_url, df.external_url)
              END
          END
        ) AS "primaryDataUrl",
        MAX(CASE WHEN df.kind = 'data' AND df.is_primary THEN df.original_filename END) AS "dataFileName",
        MAX(CASE WHEN df.kind = 'image' AND df.is_primary THEN df.original_filename END) AS "imageFileName"
      FROM datasets d
      LEFT JOIN dataset_files df ON df.dataset_id = d.id
      LEFT JOIN dataset_tags dt ON dt.dataset_id = d.id
      LEFT JOIN tags t ON t.id = dt.tag_id
      GROUP BY d.id
      ORDER BY d.title ASC
    `,
  );

  return result.rows;
}

export async function getDatasetByIdOrSlug(idOrSlug: string) {
  const result = await pool.query(
    `
      SELECT
        d.id,
        d.slug,
        d.title,
        d.summary,
        d.description,
        d.status,
        d.legacy_source_edit_url AS "legacySourceEditUrl",
        d.created_at AS "createdAt",
        d.updated_at AS "updatedAt",
        COALESCE(ARRAY_REMOVE(ARRAY_AGG(DISTINCT t.label), NULL), ARRAY[]::TEXT[]) AS tags,
        MAX(
          CASE
            WHEN df.kind = 'image' AND df.is_primary THEN
              CASE
                WHEN df.storage_provider = 'gcs' AND df.bucket_name IS NOT NULL AND df.object_path IS NOT NULL
                  THEN 'https://storage.googleapis.com/' || df.bucket_name || '/' || REPLACE(df.object_path, ' ', '%20')
                ELSE COALESCE(df.public_url, df.external_url)
              END
          END
        ) AS "imageUrl",
        MAX(
          CASE
            WHEN df.kind = 'data' AND df.is_primary THEN
              CASE
                WHEN df.storage_provider = 'gcs' AND df.bucket_name IS NOT NULL AND df.object_path IS NOT NULL
                  THEN 'https://storage.googleapis.com/' || df.bucket_name || '/' || REPLACE(df.object_path, ' ', '%20')
                ELSE COALESCE(df.public_url, df.external_url)
              END
          END
        ) AS "primaryDataUrl",
        MAX(CASE WHEN df.kind = 'data' AND df.is_primary THEN df.original_filename END) AS "dataFileName",
        MAX(CASE WHEN df.kind = 'image' AND df.is_primary THEN df.original_filename END) AS "imageFileName"
      FROM datasets d
      LEFT JOIN dataset_files df ON df.dataset_id = d.id
      LEFT JOIN dataset_tags dt ON dt.dataset_id = d.id
      LEFT JOIN tags t ON t.id = dt.tag_id
      WHERE d.id::text = $1 OR d.slug = $1
      GROUP BY d.id
      LIMIT 1
    `,
    [idOrSlug],
  );

  return result.rows[0] ?? null;
}

export async function getPrimaryDataFileForDataset(idOrSlug: string) {
  const result = await pool.query(
    `
      SELECT
        d.id AS "datasetId",
        d.slug,
        d.title,
        df.id AS "fileId",
        df.storage_provider AS "storageProvider",
        df.bucket_name AS "bucketName",
        df.object_path AS "objectPath",
        df.external_url AS "externalUrl",
        df.original_filename AS "originalFilename"
      FROM datasets d
      JOIN dataset_files df ON df.dataset_id = d.id
      WHERE (d.id::text = $1 OR d.slug = $1)
        AND df.kind = 'data'
        AND df.is_primary = TRUE
      ORDER BY df.created_at DESC
      LIMIT 1
    `,
    [idOrSlug],
  );

  return result.rows[0] ?? null;
}

export async function findDatasetByTitle(title: string) {
  const result = await pool.query<{ id: string; slug: string }>(
    `
      SELECT id, slug
      FROM datasets
      WHERE title = $1
      LIMIT 1
    `,
    [title],
  );

  return result.rows[0] ?? null;
}

export async function createDataset(params: {
  input: DatasetInput;
  userId?: string | null;
  files?: DatasetFileInput[];
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const datasetResult = await client.query<{ id: string; slug: string }>(
      `
        INSERT INTO datasets (slug, title, summary, description, status, legacy_source_edit_url, created_by_user_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, slug
      `,
      [
        slugify(params.input.title),
        params.input.title,
        params.input.summary ?? null,
        params.input.description ?? "",
        params.input.status ?? "published",
        params.input.legacySourceEditUrl ?? null,
        params.userId ?? null,
      ],
    );

    const dataset = datasetResult.rows[0]!;

    if (params.files?.length) {
      for (const file of params.files) {
        await client.query(
          `
            INSERT INTO dataset_files (
              dataset_id,
              kind,
              storage_provider,
              bucket_name,
              object_path,
              external_url,
              public_url,
              original_filename,
              mime_type,
              byte_size,
              is_primary,
              metadata
            )
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb)
          `,
          [
            dataset.id,
            file.kind,
            file.storageProvider,
            file.bucketName ?? null,
            file.objectPath ?? null,
            file.externalUrl ?? null,
            file.publicUrl ?? null,
            file.originalFilename,
            file.mimeType ?? null,
            file.byteSize ?? null,
            file.isPrimary ?? false,
            JSON.stringify(file.metadata ?? {}),
          ],
        );
      }
    }

    if (params.input.tags?.length) {
      const tagIds = await ensureTags(client, params.input.tags);
      for (const tagId of tagIds) {
        await client.query(
          `
            INSERT INTO dataset_tags (dataset_id, tag_id)
            VALUES ($1, $2)
            ON CONFLICT DO NOTHING
          `,
          [dataset.id, tagId],
        );
      }
    }

    await client.query("COMMIT");
    return dataset;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function updateDataset(params: {
  id: string;
  input: DatasetInput;
  files?: DatasetFileInput[];
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `
        UPDATE datasets
        SET
          slug = $2,
          title = $3,
          summary = $4,
          description = $5,
          status = $6,
          legacy_source_edit_url = $7,
          updated_at = NOW()
        WHERE id = $1
      `,
      [
        params.id,
        slugify(params.input.title),
        params.input.title,
        params.input.summary ?? null,
        params.input.description ?? "",
        params.input.status ?? "published",
        params.input.legacySourceEditUrl ?? null,
      ],
    );

    await client.query("DELETE FROM dataset_tags WHERE dataset_id = $1", [params.id]);

    if (params.input.tags?.length) {
      const tagIds = await ensureTags(client, params.input.tags);
      for (const tagId of tagIds) {
        await client.query(
          `
            INSERT INTO dataset_tags (dataset_id, tag_id)
            VALUES ($1, $2)
            ON CONFLICT DO NOTHING
          `,
          [params.id, tagId],
        );
      }
    }

    if (params.files?.length) {
      for (const file of params.files) {
        if (file.isPrimary) {
          await client.query(
            `
              UPDATE dataset_files
              SET is_primary = FALSE
              WHERE dataset_id = $1 AND kind = $2
            `,
            [params.id, file.kind],
          );
        }

        await client.query(
          `
            INSERT INTO dataset_files (
              dataset_id,
              kind,
              storage_provider,
              bucket_name,
              object_path,
              external_url,
              public_url,
              original_filename,
              mime_type,
              byte_size,
              is_primary,
              metadata
            )
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb)
          `,
          [
            params.id,
            file.kind,
            file.storageProvider,
            file.bucketName ?? null,
            file.objectPath ?? null,
            file.externalUrl ?? null,
            file.publicUrl ?? null,
            file.originalFilename,
            file.mimeType ?? null,
            file.byteSize ?? null,
            file.isPrimary ?? false,
            JSON.stringify(file.metadata ?? {}),
          ],
        );
      }
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function deleteDataset(id: string) {
  await pool.query("DELETE FROM datasets WHERE id = $1", [id]);
}
