// src/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDaxLwqmt-JI9Vkwh9PwpggCOd4K_sPLbQ",
  authDomain: "gpa-calculator-a6249.firebaseapp.com",
  projectId: "gpa-calculator-a6249",
  storageBucket: "gpa-calculator-a6249.firebasestorage.app",
  messagingSenderId: "82097100729",
  appId: "1:82097100729:web:d6d1a78b6648b6944c4868"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
