import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBDTEOfSUJAlZTOca8bchZWkgcnpSK2E14",
  authDomain: "genwebai-e7a4e.firebaseapp.com",
  projectId: "genwebai-e7a4e",
  storageBucket: "genwebai-e7a4e.firebasestorage.app",
  messagingSenderId: "767876489658",
  appId: "1:767876489658:web:bcf92347a9bf0c1f60fd83"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
