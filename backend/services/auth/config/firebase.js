import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { cert, getApps, initializeApp } from "firebase-admin/app";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    } catch (error) {
      console.error("⚠️ Invalid FIREBASE_SERVICE_ACCOUNT JSON:", error.message);
    }
  }

  const keyPath = path.join(__dirname, "../serviceAccountKey.json");
  if (fs.existsSync(keyPath)) {
    try {
      return JSON.parse(fs.readFileSync(keyPath, "utf-8"));
    } catch (error) {
      console.error("⚠️ Failed to read serviceAccountKey.json:", error.message);
    }
  }

  return null;
}

const serviceAccount = loadServiceAccount();

let firebaseApp = getApps()[0] || null;

if (!firebaseApp) {
  if (serviceAccount) {
    firebaseApp = initializeApp({
      credential: cert(serviceAccount),
    });
    console.log("✅ Firebase Admin initialized with service account");
  } else {
    const projectId = process.env.FIREBASE_PROJECT_ID || "brainmesh-aa89f";
    firebaseApp = initializeApp({ projectId });
    console.log(`✅ Firebase Admin initialized with projectId (${projectId})`);
  }
}

export const app = firebaseApp;
