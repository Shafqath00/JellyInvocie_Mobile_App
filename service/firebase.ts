import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyCqh1aAopEdzmx6dBWUaHmjs0gHniM1tBc",
  authDomain: "jelly-labs.firebaseapp.com",
  projectId: "jelly-labs",
  storageBucket: "jelly-labs.firebasestorage.app",
  messagingSenderId: "220356389999",
  appId: "1:220356389999:web:984a2fe01d21be0b26f19a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// 👇 This ensures the login persists across app restarts
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
