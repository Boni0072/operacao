import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDQ_q5pURFbmjuOlvB5RNslZUr6Y6Yo_aE",
  authDomain: "dhl-teste-327e8.firebaseapp.com",
  databaseURL: "https://dhl-teste-327e8-default-rtdb.firebaseio.com",
  projectId: "dhl-teste-327e8",
  storageBucket: "dhl-teste-327e8.appspot.com",
  messagingSenderId: "595095451120",
  appId: "1:595095451120:web:45f41fd724c1a9c08dd935",
  measurementId: "G-HWHPGZV7M7"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
