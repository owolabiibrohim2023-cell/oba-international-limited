// Payment initiation — Paystack in production, simulated checkout in demo mode.
// A payment is NEVER marked as paid from the frontend alone in production:
// the server verifies with Paystack before any record is marked successful.
import { auth, firebaseConfigured } from '../firebase.js';
import {
  createPayment,
  updateQuotation,
  updateBooking,
  createNotification,
  DEMO_MODE,
} from './store.js';
import { genReference } from './utils.js';

export async function initiatePayment({ quotation, booking, user }) {
  if (DEMO_MODE || !firebaseConfigured) {
    // ── Demo checkout: simulate Paystack, then record a verified payment ──
    const paystackReference = genReference('ps_demo');
    const payment = await createPayment({
      bookingId: booking.id,
      quotationId: quotation.id,
      reference: booking.reference,
      paystackReference,
      userId: user.id,
      amount: Number(quotation.amount),
      currency: quotation.currency || 'NGN',
      status: 'success',
      method: 'card (demo)',
      customerEmail: user.email,
      paidAt: new Date().toISOString(),
    });
    await updateQuotation(quotation.id, { status: 'paid' });
    await updateBooking(booking.id, { status: 'Payment Confirmed' });
    await createNotification({
      userId: user.id,
      title: 'Payment confirmed',
      message: `Payment for booking ${booking.reference} has been confirmed. Your shipment is now being processed.`,
      type: 'payment',
    }).catch(() => {});
    return { demo: true, payment };
  }

  // ── Production: initialize via serverless function ───────────────────────
  const token = await auth.currentUser.getIdToken();
  const res = await fetch('/api/paystack-init', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      quotationId: quotation.id,
      bookingId: booking.id,
      email: user.email,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Unable to initialize payment. Please try again.');
  }
  return { authorizationUrl: data.authorization_url, accessCode: data.access_code };
}

// Called when the customer returns from Paystack (?trxref=...). The server
// verifies the transaction before anything is marked as paid.
export async function verifyPaymentReturn(trxref) {
  if (DEMO_MODE || !firebaseConfigured) return null;
  const token = await auth.currentUser.getIdToken();
  const res = await fetch('/api/paystack-verify', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ reference: trxref }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Payment verification failed.');
  }
  return data;
}
