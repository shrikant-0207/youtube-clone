import fs from "fs";
import path from "path";
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

let initialized = false;
let initError = null;

function initFirebaseAdmin() {
  if (initialized || getApps().length > 0) {
    initialized = true;
    return true;
  }

  try {
    let serviceAccount = null;

    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
      serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    } else {
      const keyPath = path.resolve("firebase-service-account.json");
      if (fs.existsSync(keyPath)) {
        serviceAccount = JSON.parse(fs.readFileSync(keyPath, "utf8"));
      }
    }

    if (!serviceAccount) {
      initError = "No Firebase Admin service account configured.";
      console.warn("[Firebase Admin] Warning:", initError);
      return false;
    }

    initializeApp({
      credential: cert(serviceAccount),
    });
    initialized = true;
    console.log(
      `[Firebase Admin] Initialized for project: ${serviceAccount.project_id}`
    );
    return true;
  } catch (err) {
    initError = err.message;
    console.error("[Firebase Admin] Failed to initialize:", err.message);
    return false;
  }
}

export const getFirebaseAdmin = () => (initFirebaseAdmin() ? { auth: () => getAuth() } : null);
export const getFirebaseAdminAuth = () => (initFirebaseAdmin() ? getAuth() : null);
export const isFirebaseAdminReady = () => initFirebaseAdmin();
export const getFirebaseAdminError = () => initError;
