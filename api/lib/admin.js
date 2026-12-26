// Firebase Admin SDK — SERVER ONLY. Never import this from frontend code.
// Credentials come from environment variables (see .env.example).
//
// NOTE: the project's package.json declares "type": "module", so these
// serverless functions use ES module syntax. Keep imports extension-ed.
import admin from 'firebase-admin';

let app;

export function getAdmin() {
  if (!app) {
    const privateKey = (process.env.FIREBASE_ADMIN_PRIVATE_KEY || '').replace(/\\n/g, '\n');
    app = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
        clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
        privateKey,
      }),
    });
  }
  return app;
}

export function getDb() {
  return getAdmin().firestore();
}

// True when the server has everything it needs to talk to Firebase.
export function adminConfigured() {
  return Boolean(
    process.env.FIREBASE_ADMIN_PROJECT_ID &&
      process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
      process.env.FIREBASE_ADMIN_PRIVATE_KEY
  );
}

// Verify the Firebase ID token sent by the frontend and return the decoded user.
export async function verifyAuth(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    return await getAdmin().auth().verifyIdToken(token);
  } catch {
    return null;
  }
}

export function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

// Shared fail-closed guard: never pretend an integration is complete.
export function requireAdminConfig(res) {
  if (!adminConfigured()) {
    json(res, 500, {
      error:
        'Server is not configured. Set FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL and FIREBASE_ADMIN_PRIVATE_KEY.',
    });
    return false;
  }
  return true;
}

// Simple in-memory rate limiter (per serverless instance).
const hits = new Map();
export function rateLimit(req, { windowMs = 60 * 1000, max = 60 } = {}) {
  const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = hits.get(ip) || { count: 0, reset: now + windowMs };
  if (now > entry.reset) {
    entry.count = 0;
    entry.reset = now + windowMs;
  }
  entry.count += 1;
  hits.set(ip, entry);
  return entry.count > max;
}
