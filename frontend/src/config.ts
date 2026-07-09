export const frontendConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? "/api",
  firebase: {
    apiKey:
      import.meta.env.VITE_FIREBASE_API_KEY ??
      "AIzaSyDa1L1Pc9elL8sVMBwAJCyxKxbaQb8Pqfc",
    authDomain:
      import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? "global-americas.firebaseapp.com",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "global-americas",
    storageBucket:
      import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? "global-americas.appspot.com",
    messagingSenderId:
      import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "738195024606",
    appId:
      import.meta.env.VITE_FIREBASE_APP_ID ??
      "1:738195024606:web:4c987cd4c5f0dacae4b04f",
    measurementId:
      import.meta.env.VITE_FIREBASE_MEASUREMENT_ID ?? "G-W62TLH6VS9",
  },
};
