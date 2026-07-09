import { getFirestore } from "firebase-admin/firestore";
import path from "node:path";
import { env } from "../src/config/env.js";
import { pool } from "../src/db/pool.js";
import {
  createDataset,
  findDatasetByTitle,
  updateDataset,
} from "../src/repositories/datasetsRepository.js";
import { getFirebaseAdminApp } from "../src/services/firebaseAdmin.js";
import { copyObject, toStorageHttpUrl } from "../src/services/storageService.js";

async function main() {
  getFirebaseAdminApp();
  const firestore = getFirestore();
  const snapshot = await firestore.collection("datasets").get();
  let copiedCount = 0;
  let skippedCount = 0;
  let failedCount = 0;

  for (const document of snapshot.docs) {
    const data = document.data() as {
      title?: string;
      description?: string;
      imagePath?: string;
      imageFileName?: string;
      edit_link?: string;
    };

    if (!data.title || !data.imagePath) {
      skippedCount += 1;
      continue;
    }

    try {
      const filename = data.imageFileName || path.basename(data.imagePath);
      const destinationPath = `datasets/${document.id}/image/${filename}`;

      await copyObject({
        sourceBucket: env.SOURCE_FIREBASE_STORAGE_BUCKET,
        sourcePath: data.imagePath,
        destinationBucket: env.GCS_BUCKET,
        destinationPath,
      });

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

      await updateDataset({
        id: dataset.id,
        input: {
          title: data.title,
          description: data.description ?? "",
          legacySourceEditUrl: data.edit_link ?? "",
        },
        files: [
          {
            kind: "image",
            storageProvider: "gcs",
            originalFilename: filename,
            bucketName: env.GCS_BUCKET,
            objectPath: destinationPath,
            publicUrl: toStorageHttpUrl(env.GCS_BUCKET, destinationPath),
            isPrimary: true,
          },
        ],
      });

      copiedCount += 1;
      console.log(`Copied ${data.imagePath} to ${destinationPath}`);
    } catch (error) {
      failedCount += 1;
      const message = error instanceof Error ? error.message : String(error);
      console.error(`Failed to copy ${data.imagePath} for dataset ${data.title}: ${message}`);
    }
  }

  console.log(
    `Storage migration complete. Copied ${copiedCount} images, skipped ${skippedCount}, failed ${failedCount}.`,
  );
  await pool.end();
}

void main();
