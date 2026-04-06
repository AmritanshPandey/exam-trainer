import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  setDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from "firebase/firestore";
import { Attempt, TopicSkill } from "@/types";
import { updateTopicSkill } from "@/lib/weakness";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

function getFirebaseApp() {
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig);
  }
  return getApp();
}

function getDB() {
  return getFirestore(getFirebaseApp());
}

// ─── Attempts ────────────────────────────────────────────────────────────────

export async function saveAttempt(attempt: Attempt): Promise<string> {
  const db = getDB();
  const ref = await addDoc(collection(db, "attempts"), {
    ...attempt,
    timestamp: serverTimestamp(),
  });
  return ref.id;
}

export async function getRecentAttempts(count = 10): Promise<Attempt[]> {
  const db = getDB();
  const q = query(
    collection(db, "attempts"),
    orderBy("timestamp", "desc"),
    limit(count)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => d.data() as Attempt);
}

// ─── Topic Skills ─────────────────────────────────────────────────────────────

export async function getTopicSkills(): Promise<TopicSkill[]> {
  const db = getDB();
  const snapshot = await getDocs(collection(db, "skills"));
  return snapshot.docs.map((d) => d.data() as TopicSkill);
}

export async function updateSkillAfterAttempt(
  topic: string,
  correct: boolean,
  timeTaken: number
): Promise<TopicSkill> {
  const db = getDB();
  const skillRef = doc(db, "skills", topic);
  const existing = await getDoc(skillRef);

  const existingData = existing.exists()
    ? (existing.data() as TopicSkill)
    : null;

  const updated = updateTopicSkill(existingData, correct, timeTaken);
  const withTopic: TopicSkill = { ...updated, topic };

  await setDoc(skillRef, withTopic);
  return withTopic;
}
