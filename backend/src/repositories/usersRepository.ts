import { pool } from "../db/pool.js";

export async function upsertAdminUser(input: {
  firebaseUid: string;
  email: string;
  displayName?: string | null;
}) {
  const result = await pool.query<{ id: string }>(
    `
      INSERT INTO users (firebase_uid, email, display_name, role)
      VALUES ($1, $2, $3, 'admin')
      ON CONFLICT (email)
      DO UPDATE SET
        firebase_uid = EXCLUDED.firebase_uid,
        display_name = EXCLUDED.display_name,
        updated_at = NOW()
      RETURNING id
    `,
    [input.firebaseUid, input.email.toLowerCase(), input.displayName ?? null],
  );

  return result.rows[0]!;
}
