
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, initializeAuth, browserLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCq71sSMJmaCg-sCujqifoGjPUOAVJd6w4",
  authDomain: "serviceview-j4ksj.firebaseapp.com",
  projectId: "serviceview-j4ksj",
  storageBucket: "serviceview-j4ksj.appspot.com",
  messagingSenderId: "85256450039",
  appId: "1:85256450039:web:6fe654b6c6bddbef9088f2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, {
    persistence: browserLocalPersistence
});
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
