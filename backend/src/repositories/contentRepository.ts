import { pool } from "../db/pool.js";
import { slugify } from "../utils/slugify.js";

export async function listBlogPosts(includeDrafts = false) {
  const result = await pool.query(
    `
      SELECT
        bp.id,
        bp.slug,
        bp.title,
        bp.summary,
        bp.body_markdown AS "bodyMarkdown",
        bp.status,
        bp.published_at AS "publishedAt",
        bp.created_at AS "createdAt",
        bp.updated_at AS "updatedAt",
        COALESCE(ARRAY_REMOVE(ARRAY_AGG(DISTINCT t.label), NULL), ARRAY[]::TEXT[]) AS tags
      FROM blog_posts bp
      LEFT JOIN blog_post_tags bpt ON bpt.blog_post_id = bp.id
      LEFT JOIN tags t ON t.id = bpt.tag_id
      WHERE ($1::boolean = TRUE OR bp.status = 'published')
      GROUP BY bp.id
      ORDER BY COALESCE(bp.published_at, bp.created_at) DESC
    `,
    [includeDrafts],
  );

  return result.rows;
}

export async function getBlogPostBySlug(slug: string, includeDrafts = false) {
  const result = await pool.query(
    `
      SELECT
        bp.id,
        bp.slug,
        bp.title,
        bp.summary,
        bp.body_markdown AS "bodyMarkdown",
        bp.status,
        bp.published_at AS "publishedAt",
        bp.created_at AS "createdAt",
        bp.updated_at AS "updatedAt",
        COALESCE(ARRAY_REMOVE(ARRAY_AGG(DISTINCT t.label), NULL), ARRAY[]::TEXT[]) AS tags
      FROM blog_posts bp
      LEFT JOIN blog_post_tags bpt ON bpt.blog_post_id = bp.id
      LEFT JOIN tags t ON t.id = bpt.tag_id
      WHERE bp.slug = $1 AND ($2::boolean = TRUE OR bp.status = 'published')
      GROUP BY bp.id
      LIMIT 1
    `,
    [slug, includeDrafts],
  );

  return result.rows[0] ?? null;
}

export async function upsertBlogPost(input: {
  id?: string;
  title: string;
  summary?: string;
  bodyMarkdown: string;
  status: "draft" | "published" | "archived";
  publishedAt?: string | null;
}) {
  if (input.id) {
    const result = await pool.query(
      `
        UPDATE blog_posts
        SET
          slug = $2,
          title = $3,
          summary = $4,
          body_markdown = $5,
          status = $6,
          published_at = $7,
          updated_at = NOW()
        WHERE id = $1
        RETURNING id
      `,
      [
        input.id,
        slugify(input.title),
        input.title,
        input.summary ?? null,
        input.bodyMarkdown,
        input.status,
        input.publishedAt ?? null,
      ],
    );

    return result.rows[0];
  }

  const result = await pool.query(
    `
      INSERT INTO blog_posts (slug, title, summary, body_markdown, status, published_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id
    `,
    [
      slugify(input.title),
      input.title,
      input.summary ?? null,
      input.bodyMarkdown,
      input.status,
      input.publishedAt ?? null,
    ],
  );

  return result.rows[0];
}

export async function deleteBlogPost(id: string) {
  await pool.query("DELETE FROM blog_posts WHERE id = $1", [id]);
}

export async function listSiteContent(includeDrafts = false) {
  const result = await pool.query(
    `
      SELECT
        id,
        content_key AS "contentKey",
        title,
        body_markdown AS "bodyMarkdown",
        status,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
      FROM site_content
      WHERE ($1::boolean = TRUE OR status = 'published')
      ORDER BY content_key ASC
    `,
    [includeDrafts],
  );

  return result.rows;
}

export async function getSiteContentByKey(contentKey: string, includeDrafts = false) {
  const result = await pool.query(
    `
      SELECT
        id,
        content_key AS "contentKey",
        title,
        body_markdown AS "bodyMarkdown",
        status,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
      FROM site_content
      WHERE content_key = $1 AND ($2::boolean = TRUE OR status = 'published')
      LIMIT 1
    `,
    [contentKey, includeDrafts],
  );

  return result.rows[0] ?? null;
}

export async function upsertSiteContent(input: {
  id?: string;
  contentKey: string;
  title: string;
  bodyMarkdown: string;
  status: "draft" | "published";
}) {
  if (input.id) {
    const result = await pool.query(
      `
        UPDATE site_content
        SET
          content_key = $2,
          title = $3,
          body_markdown = $4,
          status = $5,
          updated_at = NOW()
        WHERE id = $1
        RETURNING id
      `,
      [input.id, input.contentKey, input.title, input.bodyMarkdown, input.status],
    );

    return result.rows[0];
  }

  const result = await pool.query(
    `
      INSERT INTO site_content (content_key, title, body_markdown, status)
      VALUES ($1, $2, $3, $4)
      RETURNING id
    `,
    [input.contentKey, input.title, input.bodyMarkdown, input.status],
  );

  return result.rows[0];
}

export async function deleteSiteContent(id: string) {
  await pool.query("DELETE FROM site_content WHERE id = $1", [id]);
}
