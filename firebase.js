import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
    getFirestore,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAuyAVRlWtJwC8wDijUOLKqiAQhUZZbRmw",
    authDomain: "apocchat.firebaseapp.com",
    projectId: "apocchat",
    storageBucket: "apocchat.firebasestorage.app",
    messagingSenderId: "927086783227",
    appId: "1:927086783227:web:da413297c55becea321e5e"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const provider = new GoogleAuthProvider();

export { serverTimestamp };