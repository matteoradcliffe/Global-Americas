import { getFirestore } from "firebase-admin/firestore";
import { pool } from "../src/db/pool.js";
import {
  createDataset,
  findDatasetByTitle,
  updateDataset,
} from "../src/repositories/datasetsRepository.js";
import { getFirebaseAdminApp } from "../src/services/firebaseAdmin.js";

async function main() {
  getFirebaseAdminApp();
  const firestore = getFirestore();
  const snapshot = await firestore.collection("datasets").get();
  let migratedCount = 0;
  let skippedCount = 0;

  for (const document of snapshot.docs) {
    const data = document.data() as {
      title?: string;
      description?: string;
      imagePath?: string;
      fileName?: string;
      imageFileName?: string;
      edit_link?: string;
      link?: string;
    };

    if (!data.title) {
      skippedCount += 1;
      continue;
    }

    const existing = await findDatasetByTitle(data.title);
    const dataset =
      existing ??
      (await createDataset({
        input: {
          title: data.title,
          description: data.description ?? "",
          legacySourceEditUrl: data.edit_link ?? "",
        },
      }));

    const files = [];

    if (data.link) {
      files.push({
        kind: "data" as const,
        storageProvider: "external_url" as const,
        originalFilename: data.fileName || `${data.title}.csv`,
        externalUrl: data.link,
        isPrimary: true,
      });
    }

    if (files.length > 0) {
      await updateDataset({
        id: dataset.id,
        input: {
          title: data.title,
          description: data.description ?? "",
          legacySourceEditUrl: data.edit_link ?? "",
        },
        files,
      });
    }

    migratedCount += 1;
    console.log(`Migrated Firestore metadata for dataset ${data.title}`);
  }

  console.log(
    `Firestore migration complete. Migrated ${migratedCount} dataset records, skipped ${skippedCount}.`,
  );
  await pool.end();
}

void main();
