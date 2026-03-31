// Firebase configuration — replace with your own Firebase project credentials
// from https://console.firebase.google.com

// import { initializeApp } from 'firebase/app';
// import { getAuth } from 'firebase/auth';
// import { getFirestore } from 'firebase/firestore';

// const firebaseConfig = {
//   apiKey: "YOUR_API_KEY",
//   authDomain: "YOUR_PROJECT.firebaseapp.com",
//   projectId: "YOUR_PROJECT_ID",
//   storageBucket: "YOUR_PROJECT.appspot.com",
//   messagingSenderId: "YOUR_SENDER_ID",
//   appId: "YOUR_APP_ID",
// };

// const app = initializeApp(firebaseConfig);
// export const auth = getAuth(app);
// export const db = getFirestore(app);

// --- Firestore helpers (uncomment when Firebase is configured) ---

// export async function syncUserStats(uid, stats) {
//   const ref = doc(db, 'users', uid);
//   await setDoc(ref, { stats, updatedAt: serverTimestamp() }, { merge: true });
// }

// export async function fetchUserStats(uid) {
//   const ref = doc(db, 'users', uid);
//   const snap = await getDoc(ref);
//   return snap.exists() ? snap.data().stats : null;
// }

export const firebaseReady = false; // flip to true after configuring above
