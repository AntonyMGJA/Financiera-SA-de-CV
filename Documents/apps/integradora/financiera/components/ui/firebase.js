import { getAuth } from "@firebase/auth";
import { initializeApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: "AIzaSyBS0eagyFyDELEjGUpipcsW5rZjT195Mxo",
  authDomain: "aplicaciones-web-progres.firebaseapp.com",
  projectId: "aplicaciones-web-progres",
  storageBucket: "aplicaciones-web-progres.firebasestorage.app",
  messagingSenderId: "377789109711",
  appId: "1:377789109711:web:b22d0b7c50b53fef1e6eba"
};

export const app = initializeApp(firebaseConfig);