import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyD5KcbTP3pcrp7tPJ1cleRRAElxMMui92s',
  authDomain: 'market-martin.firebaseapp.com',
  projectId: 'market-martin',
  storageBucket: 'market-martin.firebasestorage.app',
  messagingSenderId: '742411475820',
  appId: '1:742411475820:web:e3e2b2fa1210faebfdb149',
  measurementId: 'G-9037QSC80F',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
