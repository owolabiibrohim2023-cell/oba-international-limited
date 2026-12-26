// Shared payment-confirmation logic used by both the verify endpoint and the
// webhook, so a payment is recorded exactly the same way either way.
export async function applySuccessfulPayment(db, paymentRef, payment, data, { source = 'verify' } = {}) {
  const now = new Date().toISOString();

  await paymentRef.update({
    status: 'success',
    method: data?.authorization?.authorization_code ? 'card' : 'paystack',
    channel: data?.channel || null,
    paidAt: now,
    verifiedAt: now,
    verifiedVia: source,
  });

  if (payment.quotationId) {
    await db.collection('quotations').doc(payment.quotationId).update({ status: 'paid' });
  }
  if (payment.bookingId) {
    await db.collection('bookings').doc(payment.bookingId).update({
      status: 'Payment Confirmed',
      paymentStatus: 'paid',
      updatedAt: now,
    });
  }

  await db.collection('notifications').add({
    userId: payment.userId,
    title: 'Payment confirmed',
    message: `Payment for booking ${payment.reference} has been confirmed. Your shipment is now being processed.`,
    type: 'payment',
    read: false,
    createdAt: now,
  });
}
