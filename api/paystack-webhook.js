// POST /api/paystack-webhook
// Paystack webhook — the authoritative source for payment confirmation.
// Verifies the HMAC-SHA512 signature over the RAW body, protects against
// duplicates, validates amount/currency, and only then updates records.
import crypto from 'node:crypto';
import { getDb, json, requireAdminConfig } from './lib/admin.js';
import { applySuccessfulPayment } from './lib/paystack.js';

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!requireAdminConfig(res)) return;

  const rawBody = await readRawBody(req);

  // Verify signature: HMAC-SHA512 of the raw body with the secret key.
  const signature = req.headers['x-paystack-signature'];
  const secret = process.env.PAYSTACK_SECRET_KEY || '';
  if (!secret) return json(res, 500, { error: 'Paystack is not configured' });

  const expected = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
  const given = Buffer.from(String(signature || ''), 'utf8');
  const want = Buffer.from(expected, 'utf8');
  if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) {
    return json(res, 401, { error: 'Invalid signature' });
  }

  let event;
  try {
    event = JSON.parse(rawBody.toString('utf8'));
  } catch {
    return json(res, 400, { error: 'Invalid JSON' });
  }

  const db = getDb();

  if (event.event === 'charge.success') {
    const reference = event.data?.reference;
    if (reference) {
      const paymentSnap = await db
        .collection('payments')
        .where('paystackReference', '==', reference)
        .limit(1)
        .get();

      if (!paymentSnap.empty) {
        const paymentDoc = paymentSnap.docs[0];
        const payment = paymentDoc.data();

        // Duplicate webhook protection: skip if already processed.
        if (payment.status !== 'success') {
          const expectedKobo = Math.round(Number(payment.amount) * 100);
          const currencyMatches =
            (event.data.currency || '').toUpperCase() === (payment.currency || 'NGN').toUpperCase();

          if (Number(event.data.amount) === expectedKobo && currencyMatches) {
            await applySuccessfulPayment(db, paymentDoc.ref, payment, event.data, {
              source: 'webhook',
            });
          } else {
            await paymentDoc.ref.update({
              status: 'failed',
              failureReason: currencyMatches ? 'amount_mismatch' : 'currency_mismatch',
            });
          }
        }
      }
    }
  }

  // Always acknowledge receipt so Paystack stops retrying.
  return json(res, 200, { received: true });
}
