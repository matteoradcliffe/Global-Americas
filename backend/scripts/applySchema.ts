import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pool } from "../src/db/pool.js";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(currentDirectory, "../db/schema.sql");

async function main() {
  const schema = await readFile(schemaPath, "utf-8");
  await pool.query(schema);
  await pool.end();
  console.log("Applied database schema.");
}

void main();
