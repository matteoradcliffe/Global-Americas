import { pool } from "../src/db/pool.js";
import { upsertBlogPost, upsertSiteContent } from "../src/repositories/contentRepository.js";

async function main() {
  await upsertSiteContent({
    contentKey: "homepage_hero",
    title: "Trade and Movement in the Making of the Modern World.",
    bodyMarkdown:
      "Explore datasets, research notes, and historical material from the Global Americas project.\n\nThis homepage content is now served from PostgreSQL through the backend API.",
    status: "published",
  });

  await upsertSiteContent({
    contentKey: "homepage_about",
    title: "About the project",
    bodyMarkdown:
      "Global Americas brings together datasets, interpretive writing, and source material to support research on trade, exchange, movement, and empire.\n\nThis content block can be edited from the admin dashboard without developer intervention.",
    status: "published",
  });

  await upsertSiteContent({
    contentKey: "homepage_getting_started",
    title: "Getting started",
    bodyMarkdown:
      "Browse the dataset catalog, open a dataset preview, and use the blog to publish updates and context for the collection.\n\nAs migration continues, legacy Firebase-backed records can coexist with the new PostgreSQL-backed content model.",
    status: "published",
  });

  await upsertBlogPost({
    title: "Migration bootstrap post",
    summary: "Initial sample content created to validate the new blog/content pipeline.",
    bodyMarkdown:
      "This post is seeded by the backend bootstrap script.\n\nIt exists so the migrated public blog and admin workflow have known-good starter content during development.",
    status: "published",
    publishedAt: new Date().toISOString(),
  });

  console.log("Seeded bootstrap site content and blog post.");
  await pool.end();
}

void main();
