import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.9.1/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/11.9.1/firebase-auth.js';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js';
import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  Schema
} from 'https://www.gstatic.com/firebasejs/11.9.1/firebase-ai.js';

const firebaseConfig = {
  apiKey: 'AIzaSyCQ34rM9_Ieo_XA56qgUxR2mTlYhtg28V8',
  authDomain: 'it-quiz-dd25e.firebaseapp.com',
  projectId: 'it-quiz-dd25e',
  storageBucket: 'it-quiz-dd25e.firebasestorage.app',
  messagingSenderId: '1042578833111',
  appId: '1:1042578833111:web:3250ce9a0d3d608dc0fa92'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const ai = getAI(app, { backend: new GoogleAIBackend() });
const googleProvider = new GoogleAuthProvider();

const HIGHSCORES_COLLECTION = 'highscores';
const CUSTOM_EXAMS_COLLECTION = 'customExams';
const LOCAL_CACHE_KEY = 'itcertquiz_local_scores_v1';

// Ordered for highest output quality at lowest cost; falls back dynamically on 429/503/404
const CUSTOM_EXAM_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash'
];
const modelCooldowns = new Map();

const examQuestionSchema = Schema.object({
  properties: {
    questions: Schema.array({
      items: Schema.object({
        properties: {
          domain: Schema.string(),
          difficulty: Schema.enumString({ enum: ['Core', 'Intermediate', 'Exam-Ready'] }),
          question: Schema.string(),
          options: Schema.array({
            items: Schema.string(),
            minItems: 4,
            maxItems: 4
          }),
          correctIndex: Schema.integer(),
          explanation: Schema.string()
        },
        required: ['domain', 'difficulty', 'question', 'options', 'correctIndex', 'explanation']
      })
    })
  },
  required: ['questions']
});

/**
 * Generate a unique custom exam for any certification using Firebase AI Logic,
 * and persist it to Firestore under the signed-in user if authenticated.
 */
export async function generateCustomExam({ examName, focusArea = '', count = 5 }) {
  const cleanExam = String(examName || '').trim().slice(0, 80);
  if (cleanExam.length < 2) {
    throw new Error('Please enter a certification or exam name.');
  }

  const safeCount = Math.max(3, Math.min(15, Number(count) || 5));
  const cleanFocus = String(focusArea || '').trim().slice(0, 64);
  const uniqueSeed = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  // Route dynamically across models (skipping any currently in 429 cooldown)
  const rawQuestions = await generateWithModelFallback({
    cleanExam,
    cleanFocus,
    batchCount: safeCount,
    uniqueSeed
  });

  const normalized = rawQuestions.slice(0, safeCount).map((q, idx) => ({
    id: `custom-${uniqueSeed}-${idx}`,
    track: 'custom',
    domain: String(q.domain || cleanFocus || cleanExam).slice(0, 48),
    difficulty: ['Core', 'Intermediate', 'Exam-Ready'].includes(q.difficulty) ? q.difficulty : 'Intermediate',
    question: String(q.question || '').trim(),
    options: Array.isArray(q.options) && q.options.length === 4 ? q.options.map(String) : ['Option A', 'Option B', 'Option C', 'Option D'],
    correctIndex: Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex <= 3 ? q.correctIndex : 0,
    explanation: String(q.explanation || '').trim()
  }));

  if (normalized.length === 0) {
    throw new Error('No questions were generated. Please try again.');
  }

  // Persist user's unique exam to Firestore if signed in
  if (auth.currentUser) {
    try {
      await addDoc(collection(db, CUSTOM_EXAMS_COLLECTION), {
        uid: auth.currentUser.uid,
        examName: cleanExam,
        focusArea: cleanFocus || 'All Topics',
        questions: normalized,
        createdAt: serverTimestamp()
      });
    } catch {
      // Non-fatal if user is offline or storage quota exceeded
    }
  }

  return normalized;
}

async function generateWithModelFallback({ cleanExam, cleanFocus, batchCount, uniqueSeed }) {
  const prompt = [
    `You are an expert IT & Cloud certification exam author.`,
    `Generate ${batchCount} unique, scenario-based multiple-choice questions for "${cleanExam}".`,
    cleanFocus ? `Focus on: "${cleanFocus}".` : `Cover distinct official exam domains.`,
    `Seed: ${uniqueSeed}.`,
    `Rules: 4 concise options; correctIndex 0-3; crisp 1-2 sentence explanation stating why the right answer is correct and why the distractors are wrong.`
  ].join('\n');

  const now = Date.now();
  const activeModels = CUSTOM_EXAM_MODELS.filter((m) => (modelCooldowns.get(m) || 0) <= now);
  const candidates = activeModels.length > 0 ? activeModels : CUSTOM_EXAM_MODELS;

  let lastErr;
  let minWaitSec = 45;

  for (const modelName of candidates) {
    try {
      const model = getGenerativeModel(ai, {
        model: modelName,
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: examQuestionSchema,
          temperature: 0.8
        }
      });

      const response = await model.generateContent(prompt);
      const parsed = JSON.parse(response.response.text());
      if (parsed && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        return parsed.questions;
      }
      throw new Error('Empty question batch returned.');
    } catch (err) {
      lastErr = err;
      const msg = String(err?.message || '');
      const isQuota = msg.includes('429') || msg.includes('quota');
      const isFallbackable = isQuota || msg.includes('503') || msg.includes('Deadline') || msg.includes('404');

      if (isQuota) {
        const match = msg.match(/retry in (\d+(?:\.\d+)?)s/i) || msg.match(/"retryDelay":"(\d+)s"/i);
        const waitSec = match ? Math.ceil(Number(match[1])) : 45;
        minWaitSec = Math.min(minWaitSec, waitSec);
        modelCooldowns.set(modelName, Date.now() + waitSec * 1000);
      }

      if (!isFallbackable) {
        throw err;
      }
      // Otherwise continue to next model in cascade
    }
  }

  const finalMsg = String(lastErr?.message || '');
  if (finalMsg.includes('429') || finalMsg.includes('quota')) {
    throw new Error(`All AI models are currently at their free-tier rate limit. Please wait ~${minWaitSec}s and try again.`);
  }
  throw lastErr || new Error('Unable to generate custom exam right now.');
}

/**
 * Subscribe to Firebase Auth state changes.
 */
export function subscribeAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Sign in with Google popup.
 */
export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

/**
 * Sign in anonymously as a guest.
 */
export async function signInAsGuest() {
  const result = await signInAnonymously(auth);
  return result.user;
}

/**
 * Sign out the current user.
 */
export async function signOutUser() {
  await signOut(auth);
}

/**
 * Get the currently signed-in user, or null.
 */
export function getCurrentUser() {
  return auth.currentUser;
}

/**
 * Save a quiz result to Cloud Firestore (requires Firebase Auth) and local cache.
 */
export async function saveHighScore({
  playerName,
  track,
  topic = 'all',
  mode,
  score,
  totalQuestions,
  percentage,
  timeSpentSeconds
}) {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in first to save your score to the leaderboard.');
  }

  const cleanName = String(playerName || '').trim().slice(0, 32);
  if (!cleanName) {
    throw new Error('Please enter a callsign.');
  }

  const cleanTopic = String(topic || 'all').trim().slice(0, 64) || 'all';

  const payload = {
    uid: user.uid,
    isAnonymous: Boolean(user.isAnonymous),
    playerName: cleanName,
    track,
    topic: cleanTopic,
    mode,
    score: Math.round(score),
    totalQuestions: Math.round(totalQuestions),
    percentage: Number(percentage.toFixed(1)),
    timeSpentSeconds: Math.max(0, Math.round(timeSpentSeconds)),
    createdAt: serverTimestamp()
  };

  saveToLocalCache({
    ...payload,
    createdAtMs: Date.now()
  });

  const docRef = await addDoc(collection(db, HIGHSCORES_COLLECTION), payload);
  return docRef.id;
}

/**
 * Fetch top high scores from Firestore, optionally filtered by track.
 * Includes a client-side sort fallback if a composite index is still building.
 */
export async function fetchLeaderboard(trackFilter = 'all', maxItems = 25) {
  const colRef = collection(db, HIGHSCORES_COLLECTION);

  try {
    const q = trackFilter === 'all'
      ? query(colRef, orderBy('percentage', 'desc'), orderBy('timeSpentSeconds', 'asc'), limit(maxItems))
      : query(
          colRef,
          where('track', '==', trackFilter),
          orderBy('percentage', 'desc'),
          orderBy('timeSpentSeconds', 'asc'),
          limit(maxItems)
        );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => normalizeDoc(doc.id, doc.data()));
  } catch {
    const fallbackQuery = query(colRef, limit(100));
    const snapshot = await getDocs(fallbackQuery);
    let rows = snapshot.docs.map((doc) => normalizeDoc(doc.id, doc.data()));

    if (trackFilter !== 'all') {
      rows = rows.filter((r) => r.track === trackFilter);
    }

    rows.sort((a, b) => {
      if (b.percentage !== a.percentage) return b.percentage - a.percentage;
      return a.timeSpentSeconds - b.timeSpentSeconds;
    });

    return rows.slice(0, maxItems);
  }
}

/**
 * Lightweight connectivity check against Firestore.
 */
export async function verifyFirestoreConnection() {
  const q = query(collection(db, HIGHSCORES_COLLECTION), limit(1));
  await getDocs(q);
  return true;
}

function normalizeDoc(id, data) {
  let createdAtMs = Date.now();
  if (data.createdAt && typeof data.createdAt.toMillis === 'function') {
    createdAtMs = data.createdAt.toMillis();
  } else if (typeof data.createdAt === 'number') {
    createdAtMs = data.createdAt;
  }

  return {
    id,
    uid: data.uid || '',
    isAnonymous: Boolean(data.isAnonymous),
    playerName: data.playerName || 'Anonymous',
    track: data.track || 'all',
    topic: data.topic || 'all',
    mode: data.mode || 'study',
    score: Number(data.score ?? 0),
    totalQuestions: Number(data.totalQuestions ?? 0),
    percentage: Number(data.percentage ?? 0),
    timeSpentSeconds: Number(data.timeSpentSeconds ?? 0),
    createdAtMs
  };
}

function saveToLocalCache(entry) {
  try {
    const existing = JSON.parse(localStorage.getItem(LOCAL_CACHE_KEY) || '[]');
    existing.unshift(entry);
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(existing.slice(0, 50)));
  } catch {
    // Ignore storage quota errors
  }
}
