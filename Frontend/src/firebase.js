import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "genweb-fe5c6.firebaseapp.com",
  projectId: "genweb-fe5c6",
  storageBucket: "genweb-fe5c6.firebasestorage.app",
  messagingSenderId: "1010907183455",
  appId: "1:1010907183455:web:45a53ba742039f22121eea"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
