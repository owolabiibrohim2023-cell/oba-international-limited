// POST /api/paystack-init
// Initializes a Paystack transaction for a quotation.
// The amount is ALWAYS taken from the server-side quotation record — never
// from the client — so customers cannot tamper with the price.
import {
  getDb,
  verifyAuth,
  json,
  readBody,
  requireAdminConfig,
  rateLimit,
} from './lib/admin.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!requireAdminConfig(res)) return;
  if (!process.env.PAYSTACK_SECRET_KEY) {
    return json(res, 500, { error: 'Paystack is not configured (PAYSTACK_SECRET_KEY missing).' });
  }
  if (rateLimit(req, { max: 20 })) {
    return json(res, 429, { error: 'Too many payment attempts. Please try again in a minute.' });
  }

  const user = await verifyAuth(req);
  if (!user) return json(res, 401, { error: 'Authentication required' });

  let body;
  try {
    body = await readBody(req);
  } catch {
    return json(res, 400, { error: 'Invalid request body' });
  }

  const { quotationId, bookingId, email } = body || {};
  if (!quotationId || !bookingId) {
    return json(res, 400, { error: 'quotationId and bookingId are required' });
  }

  const db = getDb();
  const quotationSnap = await db.collection('quotations').doc(quotationId).get();
  if (!quotationSnap.exists) return json(res, 404, { error: 'Quotation not found' });
  const quotation = quotationSnap.data();

  const bookingSnap = await db.collection('bookings').doc(bookingId).get();
  if (!bookingSnap.exists) return json(res, 404, { error: 'Booking not found' });
  const booking = bookingSnap.data();

  // Ownership check: only the booking owner (or an admin) may pay.
  const isOwner = booking.userId === user.uid;
  const userSnap = await db.collection('users').doc(user.uid).get();
  const isAdmin = userSnap.exists && userSnap.data().role === 'admin';
  if (!isOwner && !isAdmin) return json(res, 403, { error: 'Not authorized for this booking' });

  if (quotation.status === 'paid') {
    return json(res, 400, { error: 'This quotation has already been paid' });
  }
  if (quotation.bookingId && quotation.bookingId !== bookingId) {
    return json(res, 400, { error: 'Quotation does not belong to this booking' });
  }

  const amount = Number(quotation.amount);
  if (!amount || amount <= 0) return json(res, 400, { error: 'Invalid quotation amount' });

  const currency = quotation.currency || process.env.PAYMENT_CURRENCY || 'NGN';
  const paystackReference = `OBA-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  // Record the initialized payment (status: initialized — NOT paid).
  const paymentRef = db.collection('payments').doc();
  await paymentRef.set({
    bookingId,
    quotationId,
    reference: booking.reference || bookingId,
    paystackReference,
    userId: booking.userId || user.uid,
    amount,
    currency,
    status: 'initialized',
    method: null,
    customerEmail: email || user.email || booking.email || '',
    createdAt: new Date().toISOString(),
  });

  // Initialize with Paystack (amount in the currency's smallest unit).
  try {
    const initRes = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email || user.email || booking.email,
        amount: Math.round(amount * 100),
        currency,
        reference: paystackReference,
        metadata: { bookingId, quotationId, paymentId: paymentRef.id },
        callback_url: `${
          process.env.PUBLIC_SITE_URL
            ? process.env.PUBLIC_SITE_URL
            : process.env.VERCEL_URL
              ? `https://${process.env.VERCEL_URL}`
              : ''
        }/dashboard`,
      }),
    });
    const initData = await initRes.json();
    if (!initRes.ok || !initData.status) {
      await paymentRef.update({ status: 'failed', failureReason: 'paystack_init_failed' });
      return json(res, 502, { error: initData?.message || 'Paystack initialization failed' });
    }
    return json(res, 200, {
      authorization_url: initData.data.authorization_url,
      access_code: initData.data.access_code,
      reference: paystackReference,
    });
  } catch {
    await paymentRef.update({ status: 'failed', failureReason: 'paystack_unreachable' });
    return json(res, 502, { error: 'Unable to reach Paystack' });
  }
}
