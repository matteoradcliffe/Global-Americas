import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
} from "firebase/firestore";
import { getDownloadURL, ref as storageRef } from "firebase/storage";
import { db, getStoragePrefix, storage, uploadBlob } from "../firebase.ts";
import { Dataset } from "../types/Dataset.ts";
import { DatasetPreview } from "../types/DatasetPreview.ts";

interface LegacyDatasetDocument {
  title?: string;
  description?: string;
  imagePath?: string;
  fileName?: string;
  imageFileName?: string;
  edit_link?: string;
  link?: string;
}

async function resolveImageUrl(imagePath?: string) {
  if (!imagePath) {
    return null;
  }

  try {
    return await getDownloadURL(storageRef(storage, imagePath));
  } catch (error) {
    console.error("Failed to resolve Firebase image URL:", error);
    return null;
  }
}

export async function listDatasetsFromFirebase(): Promise<Dataset[]> {
  const snapshot = await getDocs(collection(db, "datasets"));

  return Promise.all(
    snapshot.docs.map(async (datasetDocument) => {
      const data = datasetDocument.data() as LegacyDatasetDocument;

      return {
        id: datasetDocument.id,
        slug: datasetDocument.id,
        title: data.title ?? datasetDocument.id,
        summary: null,
        description: data.description ?? "",
        status: "published" as const,
        legacySourceEditUrl: data.edit_link ?? null,
        createdAt: "",
        updatedAt: "",
        tags: [],
        imageUrl: await resolveImageUrl(data.imagePath),
        primaryDataUrl: data.link ?? null,
        dataFileName: data.fileName ?? null,
        imageFileName: data.imageFileName ?? null,
      };
    }),
  );
}

export async function getDatasetFromFirebase(idOrSlug: string): Promise<Dataset | null> {
  const datasets = await listDatasetsFromFirebase();
  return (
    datasets.find(
      (dataset) => dataset.id === idOrSlug || dataset.slug === idOrSlug || dataset.title === idOrSlug,
    ) ?? null
  );
}

function parseCsv(csv: string): DatasetPreview {
  const parsedRows = csv
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter(Boolean)
    .map((row) => row.split(",").map((value) => value.trim()));

  if (parsedRows.length === 0) {
    return { columns: [], rows: [], rowCount: 0, columnCount: 0 };
  }

  const [headerRow, ...valueRows] = parsedRows;
  const columns = headerRow.map((value, index) => value || `column_${index + 1}`);
  const rows = valueRows.slice(0, 100).map((row) => {
    const record: Record<string, string> = {};

    columns.forEach((column, index) => {
      record[column] = row[index] ?? "";
    });

    return record;
  });

  return {
    columns,
    rows,
    rowCount: valueRows.length,
    columnCount: columns.length,
  };
}

export async function getDatasetPreviewFromFirebase(idOrSlug: string): Promise<DatasetPreview> {
  const dataset = await getDatasetFromFirebase(idOrSlug);

  if (!dataset?.primaryDataUrl) {
    throw new Error("Dataset link is missing in Firebase fallback.");
  }

  const response = await fetch(dataset.primaryDataUrl);

  if (!response.ok) {
    throw new Error(`Failed to fetch dataset preview: ${response.status}`);
  }

  return parseCsv(await response.text());
}

export async function createDatasetInFirebase(formData: FormData): Promise<Dataset[]> {
  const title = formData.get("title")?.toString().trim() ?? "";
  const description = formData.get("description")?.toString() ?? "";
  const legacySourceEditUrl = formData.get("legacySourceEditUrl")?.toString() ?? "";
  const externalDataUrl = formData.get("externalDataUrl")?.toString() ?? "";
  const datasetFile = formData.get("datasetFile");
  const imageFile = formData.get("imageFile");

  if (!title) {
    throw new Error("Dataset title is required.");
  }

  let imagePath = "";
  let imageFileName = "";

  if (imageFile instanceof File) {
    imageFileName = imageFile.name;
    imagePath = `${getStoragePrefix()}/dataset_images/${imageFile.name}`;
    await uploadBlob(imageFile, imagePath);
  }

  await setDoc(doc(db, "datasets", title), {
    title,
    description,
    imagePath,
    fileName: datasetFile instanceof File ? datasetFile.name : "",
    imageFileName,
    edit_link: legacySourceEditUrl,
    link: externalDataUrl,
  });

  return listDatasetsFromFirebase();
}

export async function updateDatasetInFirebase(id: string, formData: FormData): Promise<Dataset[]> {
  const title = formData.get("title")?.toString().trim() ?? id;
  const description = formData.get("description")?.toString() ?? "";
  const legacySourceEditUrl = formData.get("legacySourceEditUrl")?.toString() ?? "";
  const externalDataUrl = formData.get("externalDataUrl")?.toString() ?? "";
  const datasetFile = formData.get("datasetFile");
  const imageFile = formData.get("imageFile");

  const existing = await getDatasetFromFirebase(id);
  let imagePath = existing?.imageUrl ? undefined : "";
  let imageFileName = existing?.imageFileName ?? "";

  const rawSnapshot = await getDocs(collection(db, "datasets"));
  const existingRaw = rawSnapshot.docs.find((datasetDocument) => datasetDocument.id === id)?.data() as
    | LegacyDatasetDocument
    | undefined;

  imagePath = existingRaw?.imagePath ?? "";

  if (imageFile instanceof File) {
    imageFileName = imageFile.name;
    imagePath = `${getStoragePrefix()}/dataset_images/${imageFile.name}`;
    await uploadBlob(imageFile, imagePath);
  }

  if (title !== id) {
    await deleteDoc(doc(db, "datasets", id));
  }

  await setDoc(doc(db, "datasets", title), {
    title,
    description,
    imagePath,
    fileName:
      datasetFile instanceof File
        ? datasetFile.name
        : existing?.dataFileName ?? "",
    imageFileName,
    edit_link: legacySourceEditUrl,
    link: externalDataUrl,
  });

  return listDatasetsFromFirebase();
}

export async function deleteDatasetInFirebase(id: string): Promise<void> {
  await deleteDoc(doc(db, "datasets", id));
}
