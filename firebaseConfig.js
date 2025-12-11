import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// --- PASTE YOUR KEYS INSIDE THIS BLOCK ---
const firebaseConfig = {
    apiKey: "AIzaSyCRt303DwaMsLfsYfL9r700QXcpbIcD8oY",
    authDomain: "chatapp-43fe3.firebaseapp.com",
    projectId: "chatapp-43fe3",
    storageBucket: "chatapp-43fe3.firebasestorage.app",
    messagingSenderId: "911419497284",
    appId: "1:911419497284:web:5b977dd4a18a71d22ad511",
};
// -----------------------------------------

// ... (Your API keys are fine above this) ...

// ... (Your API keys are fine above this, do not change them) ...

const app = initializeApp(firebaseConfig);

// EXPORT 'app' HERE (This is the missing piece):
export { app };

export const auth = getAuth(app);
export const database = getFirestore(app);