import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  setPersistence,
  browserSessionPersistence,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage, ref, uploadBytes } from "firebase/storage";
import { frontendConfig } from "./config.ts";

const app = initializeApp(frontendConfig.firebase);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

setPersistence(auth, browserSessionPersistence).catch((error) => {
  console.error(error);
});

export function getStoragePrefix(): string {
  return import.meta.env.MODE === "development" ? "dev" : "prod";
}

export async function uploadBlob(blob: Blob, location: string): Promise<void> {
  const blobRef = ref(storage, location);
  await uploadBytes(blobRef, blob);
}

export { auth, createUserWithEmailAndPassword, signInWithEmailAndPassword };
export { db, storage };
export default auth;
