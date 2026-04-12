import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyB_Bt8IrF1wV0MTaDH71dzqpMqhKndY5ec',
  authDomain: 'health-compass-42a25.firebaseapp.com',
  projectId: 'health-compass-42a25',
  storageBucket: 'health-compass-42a25.firebasestorage.app',
  messagingSenderId: '916422689539',
  appId: '1:916422689539:web:eda27a508c8f3df4801f36',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);
export const db = getFirestore(app);
