// Gói Firebase cho Tàn Lửa: đăng nhập bằng email và lưu lượt chơi lên Firestore (bản lite, không cần kết nối liên tục).
export { initializeApp } from 'firebase/app';
export { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, connectAuthEmulator } from 'firebase/auth';
export { getFirestore, doc, getDoc, getDocs, setDoc, collection, serverTimestamp, connectFirestoreEmulator } from 'firebase/firestore/lite';
