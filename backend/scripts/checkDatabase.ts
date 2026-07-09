import { pool } from "../src/db/pool.js";

async function main() {
  const currentDatabase = await pool.query<{ current_database: string }>(
    "SELECT current_database()",
  );
  const currentUser = await pool.query<{ current_user: string }>(
    "SELECT current_user",
  );
  const version = await pool.query<{ version: string }>("SELECT version()");
  const datasetTable = await pool.query<{ exists: boolean }>(
    `
      SELECT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'datasets'
      )
    `,
  );

  console.log("Database connection successful.");
  console.log(`Database: ${currentDatabase.rows[0]?.current_database ?? "unknown"}`);
  console.log(`User: ${currentUser.rows[0]?.current_user ?? "unknown"}`);
  console.log(`PostgreSQL: ${version.rows[0]?.version ?? "unknown"}`);
  console.log(
    `Schema status: datasets table ${datasetTable.rows[0]?.exists ? "exists" : "does not exist yet"}`,
  );

  await pool.end();
}

void main().catch(async (error) => {
  console.error("Database connection check failed.");
  console.error(error);
  await pool.end().catch(() => undefined);
  process.exit(1);
});
