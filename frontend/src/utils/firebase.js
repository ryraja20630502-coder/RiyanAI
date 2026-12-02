import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim();

let auth = null;
let googleProvider = null;

if (apiKey) {
  const firebaseConfig = {
    apiKey,
    authDomain:
      import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ||
      "brainmesh-aa89f.firebaseapp.com",
    projectId:
      import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || "brainmesh-aa89f",
    storageBucket:
      import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ||
      "brainmesh-aa89f.firebasestorage.app",
    messagingSenderId:
      import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ||
      "767800304999",
    appId:
      import.meta.env.VITE_FIREBASE_APP_ID?.trim() ||
      "1:767800304999:web:fc5f6e98572a6ec0d7bbc2",
  };

  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
} else {
  console.warn(
    "⚠️ VITE_FIREBASE_API_KEY is not set in frontend/.env. Google login is disabled."
  );
}

export { auth, googleProvider };
