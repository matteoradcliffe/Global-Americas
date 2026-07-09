import { Storage } from "@google-cloud/storage";
import { env } from "../config/env.js";

const destinationStorage = new Storage();
const bucket = destinationStorage.bucket(env.GCS_BUCKET);
const sourceStorage = env.SOURCE_GOOGLE_APPLICATION_CREDENTIALS
  ? new Storage({ keyFilename: env.SOURCE_GOOGLE_APPLICATION_CREDENTIALS })
  : destinationStorage;

export interface UploadedObject {
  bucketName: string;
  objectPath: string;
  publicUrl: string;
  mimeType?: string;
  byteSize?: number;
}

export function toStorageHttpUrl(bucketName: string, objectPath: string) {
  const encodedPath = objectPath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return `https://storage.googleapis.com/${bucketName}/${encodedPath}`;
}

export async function uploadBuffer(params: {
  datasetId: string;
  kind: "data" | "image" | "pdf" | "attachment";
  originalFilename: string;
  mimeType?: string;
  buffer: Buffer;
}): Promise<UploadedObject> {
  const sanitizedFilename = params.originalFilename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const objectPath = `datasets/${params.datasetId}/${params.kind}/${Date.now()}-${sanitizedFilename}`;
  const file = bucket.file(objectPath);

  await file.save(params.buffer, {
    contentType: params.mimeType,
    resumable: false,
    metadata: {
      cacheControl: "private, max-age=0, no-cache",
    },
  });

  return {
    bucketName: env.GCS_BUCKET,
    objectPath,
    publicUrl: toStorageHttpUrl(env.GCS_BUCKET, objectPath),
    mimeType: params.mimeType,
    byteSize: params.buffer.length,
  };
}

export async function downloadObjectAsString(bucketName: string, objectPath: string) {
  const [contents] = await destinationStorage.bucket(bucketName).file(objectPath).download();
  return contents.toString("utf-8");
}

export async function copyObject(params: {
  sourceBucket: string;
  sourcePath: string;
  destinationBucket: string;
  destinationPath: string;
}) {
  const sourceFile = sourceStorage.bucket(params.sourceBucket).file(params.sourcePath);
  const destinationFile = destinationStorage
    .bucket(params.destinationBucket)
    .file(params.destinationPath);
  const [contents] = await sourceFile.download();
  const [metadata] = await sourceFile.getMetadata().catch(() => [{ contentType: undefined }]);

  await destinationFile.save(contents, {
    resumable: false,
    contentType: metadata.contentType,
  });
}
