// POST /api/paystack-verify
// Verifies a Paystack transaction server-side and only then marks the
// payment as successful. The frontend redirect alone is never trusted.
import {
  getDb,
  verifyAuth,
  json,
  readBody,
  requireAdminConfig,
  rateLimit,
} from './lib/admin.js';
import { applySuccessfulPayment } from './lib/paystack.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!requireAdminConfig(res)) return;
  if (!process.env.PAYSTACK_SECRET_KEY) {
    return json(res, 500, { error: 'Paystack is not configured (PAYSTACK_SECRET_KEY missing).' });
  }
  if (rateLimit(req, { max: 30 })) {
    return json(res, 429, { error: 'Too many verification attempts. Please try again shortly.' });
  }

  const user = await verifyAuth(req);
  if (!user) return json(res, 401, { error: 'Authentication required' });

  let body;
  try {
    body = await readBody(req);
  } catch {
    return json(res, 400, { error: 'Invalid request body' });
  }

  const { reference } = body || {};
  if (!reference) return json(res, 400, { error: 'reference is required' });

  const db = getDb();
  const paymentSnap = await db
    .collection('payments')
    .where('paystackReference', '==', reference)
    .limit(1)
    .get();
  if (paymentSnap.empty) return json(res, 404, { error: 'Payment record not found' });

  const paymentDoc = paymentSnap.docs[0];
  const payment = paymentDoc.data();

  // Ownership check
  if (payment.userId !== user.uid) {
    const userSnap = await db.collection('users').doc(user.uid).get();
    const isAdmin = userSnap.exists && userSnap.data().role === 'admin';
    if (!isAdmin) return json(res, 403, { error: 'Not authorized for this payment' });
  }

  // Idempotency: already verified — nothing to do.
  if (payment.status === 'success') {
    return json(res, 200, { status: 'success', message: 'Payment already verified' });
  }

  // Verify with Paystack
  let verification;
  try {
    const verifyRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      { headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` } }
    );
    verification = await verifyRes.json();
  } catch {
    return json(res, 502, { error: 'Unable to reach Paystack' });
  }

  if (!verification.status || verification.data?.status !== 'success') {
    await paymentDoc.ref.update({
      status: 'failed',
      failureReason: verification?.data?.status || 'not_successful',
    });
    return json(res, 400, { error: 'Payment was not successful' });
  }

  // Validate amount, currency and reference against our own record.
  const expectedKobo = Math.round(Number(payment.amount) * 100);
  if (Number(verification.data.amount) !== expectedKobo) {
    await paymentDoc.ref.update({ status: 'failed', failureReason: 'amount_mismatch' });
    return json(res, 400, { error: 'Amount mismatch — payment rejected' });
  }
  if ((verification.data.currency || '').toUpperCase() !== (payment.currency || 'NGN').toUpperCase()) {
    await paymentDoc.ref.update({ status: 'failed', failureReason: 'currency_mismatch' });
    return json(res, 400, { error: 'Currency mismatch — payment rejected' });
  }
  if (verification.data.reference && verification.data.reference !== payment.paystackReference) {
    await paymentDoc.ref.update({ status: 'failed', failureReason: 'reference_mismatch' });
    return json(res, 400, { error: 'Reference mismatch — payment rejected' });
  }

  await applySuccessfulPayment(db, paymentDoc.ref, payment, verification.data, { source: 'verify' });
  return json(res, 200, { status: 'success', message: 'Payment verified' });
}
