import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCO9WnNM5yaBYTBosvs95ZA6uy2WScUJzs",
  authDomain: "yourtube-8cda9-3ec58.firebaseapp.com",
  projectId: "yourtube-8cda9-3ec58",
  storageBucket: "yourtube-8cda9-3ec58.firebasestorage.app",
  messagingSenderId: "382480801461",
  appId: "1:382480801461:web:b740cd2feaa09f2a89e8fc",
  measurementId: "G-VYSYCKLXNY",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export { app, auth, provider };
