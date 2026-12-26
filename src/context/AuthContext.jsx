import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, firebaseConfigured } from '../firebase.js';
import { seedDatabase } from '../data/demo.js';

const AuthContext = createContext(null);

// ── Demo-mode auth helpers (localStorage) ────────────────────────────────────
const DEMO_DB_KEY = 'oba_demo_db_v1';
const DEMO_SESSION_KEY = 'oba_demo_session';

function demoDb() {
  try {
    const raw = JSON.parse(localStorage.getItem(DEMO_DB_KEY));
    if (raw && Array.isArray(raw.users) && raw.users.length) return raw;
  } catch {
    /* corrupted storage — reseed below */
  }
  // Seeding here (not only in the data layer) means demo logins work even when
  // the visitor lands directly on /login without visiting another page first.
  const seeded = seedDatabase();
  demoSaveDb(seeded);
  return seeded;
}

function demoSaveDb(data) {
  localStorage.setItem(DEMO_DB_KEY, JSON.stringify(data));
}

function publicUser(u) {
  if (!u) return null;
  const { password, ...rest } = u;
  return rest;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (firebaseConfigured && auth) {
      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        if (fbUser) {
          try {
            const snap = await getDoc(doc(db, 'users', fbUser.uid));
            const profile = snap.exists() ? snap.data() : {};
            setUser({
              id: fbUser.uid,
              email: fbUser.email,
              fullName: profile.fullName || fbUser.displayName || '',
              phone: profile.phone || '',
              role: profile.role || 'customer',
            });
          } catch {
            setUser({ id: fbUser.uid, email: fbUser.email, role: 'customer' });
          }
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return unsub;
    }
    // Demo mode: restore session from localStorage
    const sessionId = localStorage.getItem(DEMO_SESSION_KEY);
    if (sessionId) {
      const found = (demoDb().users || []).find((u) => u.id === sessionId);
      setUser(publicUser(found));
    }
    setLoading(false);
  }, []);

  async function register(email, password, fullName, phone) {
    if (firebaseConfigured && auth) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      // Role is ALWAYS 'customer' on public registration. Admins are
      // provisioned separately (see README) — never via this form.
      await setDoc(doc(db, 'users', cred.user.uid), {
        fullName,
        email,
        phone,
        role: 'customer',
        createdAt: new Date().toISOString(),
      });
      return { id: cred.user.uid, email, fullName, phone, role: 'customer' };
    }
    const data = demoDb();
    if ((data.users || []).some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this email already exists. Please log in.');
    }
    const newUser = {
      id: `demo_${Date.now().toString(36)}`,
      email,
      password,
      fullName,
      phone,
      role: 'customer',
      createdAt: new Date().toISOString(),
    };
    data.users = [...(data.users || []), newUser];
    demoSaveDb(data);
    localStorage.setItem(DEMO_SESSION_KEY, newUser.id);
    const pub = publicUser(newUser);
    setUser(pub);
    return pub;
  }

  async function login(email, password) {
    if (firebaseConfigured && auth) {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const snap = await getDoc(doc(db, 'users', cred.user.uid));
      const profile = snap.exists() ? snap.data() : {};
      const u = {
        id: cred.user.uid,
        email: cred.user.email,
        fullName: profile.fullName || '',
        phone: profile.phone || '',
        role: profile.role || 'customer',
      };
      setUser(u);
      return u;
    }
    const found = (demoDb().users || []).find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) throw new Error('Invalid email or password.');
    localStorage.setItem(DEMO_SESSION_KEY, found.id);
    const pub = publicUser(found);
    setUser(pub);
    return pub;
  }

  async function logout() {
    if (firebaseConfigured && auth) {
      await signOut(auth);
    }
    localStorage.removeItem(DEMO_SESSION_KEY);
    setUser(null);
  }

  async function updateProfile(patch) {
    if (!user) return;
    if (firebaseConfigured && auth) {
      await setDoc(doc(db, 'users', user.id), patch, { merge: true });
      setUser({ ...user, ...patch });
      return;
    }
    const data = demoDb();
    data.users = (data.users || []).map((u) =>
      u.id === user.id ? { ...u, ...patch } : u
    );
    demoSaveDb(data);
    setUser({ ...user, ...patch });
  }

  const value = {
    user,
    loading,
    isAdmin: user?.role === 'admin',
    register,
    login,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
