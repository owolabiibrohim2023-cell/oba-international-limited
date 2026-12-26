// ─────────────────────────────────────────────────────────────────────────────
// Data layer — one API, two backends:
//   • Firebase Firestore (production, when VITE_FIREBASE_* vars are set)
//   • localStorage demo store (when Firebase is not configured)
// Components only ever call the exported functions below.
// ─────────────────────────────────────────────────────────────────────────────
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, firebaseConfigured } from '../firebase.js';
import { seedDatabase } from '../data/demo.js';
import { DEFAULT_SETTINGS, DEFAULT_SERVICES, DEFAULT_FAQS } from './constants.js';
import { uid } from './utils.js';

export const DEMO_MODE = !firebaseConfigured;

// ── Demo store (localStorage) ────────────────────────────────────────────────
const DEMO_KEY = 'oba_demo_db_v1';

function demoLoad() {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* corrupted storage — reseed */
  }
  const seeded = seedDatabase();
  demoSave(seeded);
  return seeded;
}

function demoSave(data) {
  localStorage.setItem(DEMO_KEY, JSON.stringify(data));
}

function demoCollection(name) {
  const data = demoLoad();
  return data[name] || [];
}

function demoWrite(name, rows) {
  const data = demoLoad();
  data[name] = rows;
  demoSave(data);
}

function demoFind(name, predicate) {
  return demoCollection(name).filter(predicate);
}

function demoInsert(name, row) {
  const rows = demoCollection(name);
  rows.push(row);
  demoWrite(name, rows);
  return row;
}

function demoPatch(name, id, patch) {
  const rows = demoCollection(name).map((r) =>
    r.id === id ? { ...r, ...patch, updatedAt: new Date().toISOString() } : r
  );
  demoWrite(name, rows);
  return rows.find((r) => r.id === id);
}

function demoRemove(name, id) {
  demoWrite(
    name,
    demoCollection(name).filter((r) => r.id !== id)
  );
}

// ── Firestore helpers ────────────────────────────────────────────────────────
function fsDoc(d) {
  const data = d.data();
  const out = { id: d.id, ...data };
  Object.keys(out).forEach((k) => {
    const v = out[k];
    if (v && typeof v === 'object' && typeof v.toDate === 'function') {
      out[k] = v.toDate().toISOString();
    }
  });
  return out;
}

async function fsList(coll, ...constraints) {
  const q = query(collection(db, coll), ...constraints);
  const snap = await getDocs(q);
  return snap.docs.map(fsDoc);
}

async function fsCreate(coll, data) {
  const payload = { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
  const refDoc = await addDoc(collection(db, coll), payload);
  return { id: refDoc.id, ...data, createdAt: new Date().toISOString() };
}

async function fsPatch(coll, id, patch) {
  await updateDoc(doc(db, coll, id), { ...patch, updatedAt: serverTimestamp() });
  return { id, ...patch };
}

// ── Public API ───────────────────────────────────────────────────────────────

export async function getSettings() {
  if (DEMO_MODE) {
    const rows = demoCollection('site_settings');
    return rows[0] || { id: 'main', ...DEFAULT_SETTINGS };
  }
  const rows = await fsList('site_settings');
  if (rows.length) return rows[0];
  return { id: 'main', ...DEFAULT_SETTINGS };
}

export async function updateSettings(patch) {
  if (DEMO_MODE) {
    const rows = demoCollection('site_settings');
    const current = rows[0] || { id: 'main', ...DEFAULT_SETTINGS };
    demoWrite('site_settings', [{ ...current, ...patch }]);
    return { ...current, ...patch };
  }
  const rows = await fsList('site_settings');
  if (rows.length) {
    await fsPatch('site_settings', rows[0].id, patch);
    return { ...rows[0], ...patch };
  }
  return fsCreate('site_settings', { id: 'main', ...DEFAULT_SETTINGS, ...patch });
}

export async function listServices(includeInactive = false) {
  let rows;
  if (DEMO_MODE) {
    rows = demoCollection('services');
  } else {
    rows = await fsList('services', orderBy('sortOrder'));
    if (!rows.length) rows = DEFAULT_SERVICES;
  }
  rows = [...rows].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  return includeInactive ? rows : rows.filter((s) => s.active !== false);
}

export async function saveService(service) {
  if (DEMO_MODE) {
    if (service.id && demoCollection('services').some((s) => s.id === service.id)) {
      return demoPatch('services', service.id, service);
    }
    return demoInsert('services', { ...service, id: service.id || uid('svc') });
  }
  if (service.id) {
    await fsPatch('services', service.id, service);
    return service;
  }
  return fsCreate('services', service);
}

export async function deleteService(id) {
  if (DEMO_MODE) return demoRemove('services', id);
  return deleteDoc(doc(db, 'services', id));
}

export async function listFaqs() {
  let rows;
  if (DEMO_MODE) {
    rows = demoCollection('faqs');
  } else {
    rows = await fsList('faqs', orderBy('sortOrder'));
    if (!rows.length) rows = DEFAULT_FAQS;
  }
  return [...rows].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
}

export async function saveFaq(faq) {
  if (DEMO_MODE) {
    if (faq.id && demoCollection('faqs').some((f) => f.id === faq.id)) {
      return demoPatch('faqs', faq.id, faq);
    }
    return demoInsert('faqs', { ...faq, id: faq.id || uid('faq') });
  }
  if (faq.id) {
    await fsPatch('faqs', faq.id, faq);
    return faq;
  }
  return fsCreate('faqs', faq);
}

export async function deleteFaq(id) {
  if (DEMO_MODE) return demoRemove('faqs', id);
  return deleteDoc(doc(db, 'faqs', id));
}

export async function listBookings({ userId, status, search } = {}) {
  let rows;
  if (DEMO_MODE) {
    rows = demoCollection('bookings');
  } else {
    const constraints = [];
    if (userId) constraints.push(where('userId', '==', userId));
    if (status) constraints.push(where('status', '==', status));
    constraints.push(orderBy('createdAt', 'desc'));
    rows = await fsList('bookings', ...constraints);
  }
  if (userId) rows = rows.filter((b) => b.userId === userId);
  if (status) rows = rows.filter((b) => b.status === status);
  if (search) {
    const s = search.toLowerCase();
    rows = rows.filter(
      (b) =>
        (b.reference || '').toLowerCase().includes(s) ||
        (b.fullName || '').toLowerCase().includes(s) ||
        (b.email || '').toLowerCase().includes(s) ||
        (b.destinationCountry || '').toLowerCase().includes(s)
    );
  }
  return [...rows].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getBooking(id) {
  if (DEMO_MODE) return demoCollection('bookings').find((b) => b.id === id) || null;
  const snap = await getDoc(doc(db, 'bookings', id));
  return snap.exists() ? fsDoc(snap) : null;
}

export async function createBooking(data) {
  if (DEMO_MODE) {
    return demoInsert('bookings', {
      ...data,
      id: uid('bkg'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
  return fsCreate('bookings', data);
}

export async function updateBooking(id, patch) {
  if (DEMO_MODE) return demoPatch('bookings', id, patch);
  return fsPatch('bookings', id, patch);
}

export async function listShipments({ userId } = {}) {
  let rows;
  if (DEMO_MODE) {
    rows = demoCollection('shipments');
  } else {
    rows = await fsList('shipments', orderBy('createdAt', 'desc'));
  }
  if (userId) rows = rows.filter((s) => s.userId === userId);
  return [...rows].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getShipmentByTracking(trackingNumber) {
  const num = String(trackingNumber || '').trim().toUpperCase();
  if (!num) return null;
  let shipment = null;
  if (DEMO_MODE) {
    shipment = demoCollection('shipments').find(
      (s) => String(s.trackingNumber).toUpperCase() === num
    );
  } else {
    const rows = await fsList('shipments', where('trackingNumber', '==', num));
    shipment = rows[0] || null;
  }
  if (!shipment) return null;
  const events = await listTrackingEvents(shipment.id);
  const booking = shipment.bookingId ? await getBooking(shipment.bookingId) : null;
  return { shipment, events, booking };
}

export async function createShipment(data) {
  if (DEMO_MODE) {
    return demoInsert('shipments', {
      ...data,
      id: uid('shp'),
      createdAt: new Date().toISOString(),
    });
  }
  return fsCreate('shipments', data);
}

export async function updateShipment(id, patch) {
  if (DEMO_MODE) return demoPatch('shipments', id, patch);
  return fsPatch('shipments', id, patch);
}

export async function listTrackingEvents(shipmentId) {
  let rows;
  if (DEMO_MODE) {
    rows = demoFind('tracking_events', (e) => e.shipmentId === shipmentId);
  } else {
    rows = await fsList(
      'tracking_events',
      where('shipmentId', '==', shipmentId),
      orderBy('timestamp', 'asc')
    );
  }
  return [...rows].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
}

export async function addTrackingEvent(data) {
  if (DEMO_MODE) {
    return demoInsert('tracking_events', {
      ...data,
      id: uid('evt'),
      timestamp: data.timestamp || new Date().toISOString(),
    });
  }
  const payload = {
    ...data,
    timestamp: data.timestamp ? Timestamp.fromDate(new Date(data.timestamp)) : serverTimestamp(),
  };
  return fsCreate('tracking_events', payload);
}

export async function listQuotations({ userId, bookingId } = {}) {
  let rows;
  if (DEMO_MODE) {
    rows = demoCollection('quotations');
  } else {
    const constraints = [];
    if (userId) constraints.push(where('userId', '==', userId));
    if (bookingId) constraints.push(where('bookingId', '==', bookingId));
    constraints.push(orderBy('createdAt', 'desc'));
    rows = await fsList('quotations', ...constraints);
  }
  if (userId) rows = rows.filter((q) => q.userId === userId);
  if (bookingId) rows = rows.filter((q) => q.bookingId === bookingId);
  return [...rows].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function createQuotation(data) {
  if (DEMO_MODE) {
    return demoInsert('quotations', {
      ...data,
      id: uid('quo'),
      createdAt: new Date().toISOString(),
    });
  }
  return fsCreate('quotations', data);
}

export async function updateQuotation(id, patch) {
  if (DEMO_MODE) return demoPatch('quotations', id, patch);
  return fsPatch('quotations', id, patch);
}

export async function listPayments({ userId, status } = {}) {
  let rows;
  if (DEMO_MODE) {
    rows = demoCollection('payments');
  } else {
    const constraints = [];
    if (userId) constraints.push(where('userId', '==', userId));
    if (status) constraints.push(where('status', '==', status));
    constraints.push(orderBy('createdAt', 'desc'));
    rows = await fsList('payments', ...constraints);
  }
  if (userId) rows = rows.filter((p) => p.userId === userId);
  if (status) rows = rows.filter((p) => p.status === status);
  return [...rows].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function createPayment(data) {
  if (DEMO_MODE) {
    return demoInsert('payments', {
      ...data,
      id: uid('pay'),
      createdAt: new Date().toISOString(),
    });
  }
  return fsCreate('payments', data);
}

export async function updatePayment(id, patch) {
  if (DEMO_MODE) return demoPatch('payments', id, patch);
  return fsPatch('payments', id, patch);
}

export async function listNotifications(userId) {
  let rows;
  if (DEMO_MODE) {
    rows = demoFind('notifications', (n) => n.userId === userId);
  } else {
    rows = await fsList('notifications', where('userId', '==', userId), orderBy('createdAt', 'desc'));
  }
  return [...rows].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function createNotification(data) {
  if (DEMO_MODE) {
    return demoInsert('notifications', {
      ...data,
      id: uid('ntf'),
      read: false,
      createdAt: new Date().toISOString(),
    });
  }
  return fsCreate('notifications', { ...data, read: false });
}

export async function markNotificationRead(id) {
  if (DEMO_MODE) return demoPatch('notifications', id, { read: true });
  return fsPatch('notifications', id, { read: true });
}

export async function sendContactMessage(data) {
  if (DEMO_MODE) {
    return demoInsert('contact_messages', {
      ...data,
      id: uid('msg'),
      createdAt: new Date().toISOString(),
    });
  }
  return fsCreate('contact_messages', data);
}

export async function listContactMessages() {
  if (DEMO_MODE) return demoCollection('contact_messages');
  return fsList('contact_messages', orderBy('createdAt', 'desc'));
}

// File upload — Firebase Storage in production; metadata only in demo mode.
// Website images (hero/banner) — admins only. Stored under `website/` in
// Firebase Storage; in demo mode a data URL is kept so the preview still works.
export async function uploadSiteImage(file) {
  const safeName = file.name.replace(/[^\w.\-]+/g, '_');
  if (DEMO_MODE) {
    if (file.size > 1024 * 1024) {
      throw new Error('Demo mode supports images up to 1 MB. Configure Firebase Storage for larger files.');
    }
    const url = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Could not read that image.'));
      reader.readAsDataURL(file);
    });
    return { name: safeName, url, size: file.size, demo: true };
  }
  const path = `website/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);
  return { name: safeName, url, size: file.size };
}

export async function uploadDocument(file, userId) {
  const safeName = file.name.replace(/[^\w.\-]+/g, '_');
  if (DEMO_MODE) {
    return { name: safeName, url: null, size: file.size };
  }
  const path = `bookings/${userId || 'guest'}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);
  return { name: safeName, url, size: file.size };
}
