import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";


const firebaseConfig = {
  apiKey: "AIzaSyAnXTRG2q1ln_af5wrjA9hgi7Cgx9FleTs",
  authDomain: "kovai-stories.firebaseapp.com",
  projectId: "kovai-stories",
  storageBucket: "kovai-stories.firebasestorage.app",
  messagingSenderId: "432974028523",
  appId: "1:432974028523:web:aa99be34d90d034c1da8ae",
  measurementId: "G-6ECP9J24MG"
};


const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);