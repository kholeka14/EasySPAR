import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Configured from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyDQviesRJyT2J66O5PTc_J62lwM6v9hjm4",
  authDomain: "neural-flow-d4dh4.firebaseapp.com",
  projectId: "neural-flow-d4dh4",
  storageBucket: "neural-flow-d4dh4.firebasestorage.app",
  messagingSenderId: "1042363282164",
  appId: "1:1042363282164:web:f8c418a591ef953187a4a1"
};

const app = initializeApp(firebaseConfig);

// Note: Passing the custom database ID as required for provisioned Firestore databases in this environment
export const db = getFirestore(app, "ai-studio-easyspar-c35b7e92-a709-4ae0-a280-704014b6fa0a");
