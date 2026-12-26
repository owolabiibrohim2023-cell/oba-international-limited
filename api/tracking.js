// GET /api/tracking?number=OBA-TRK-XXXXXX
// Public shipment tracking endpoint with basic rate limiting.
// Internal notes are stripped before responding.
import { getDb, json, requireAdminConfig, rateLimit } from './lib/admin.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  if (!requireAdminConfig(res)) return;
  if (rateLimit(req, { max: 60 })) {
    return json(res, 429, { error: 'Too many requests. Please slow down.' });
  }

  const number = String(req.query?.number || '').trim().toUpperCase();
  if (!number) return json(res, 400, { error: 'Tracking number is required' });

  const db = getDb();
  const shipmentSnap = await db
    .collection('shipments')
    .where('trackingNumber', '==', number)
    .limit(1)
    .get();
  if (shipmentSnap.empty) return json(res, 404, { error: 'Shipment not found' });

  const shipmentDoc = shipmentSnap.docs[0];
  const shipment = shipmentDoc.data();

  const eventsSnap = await db
    .collection('tracking_events')
    .where('shipmentId', '==', shipmentDoc.id)
    .orderBy('timestamp', 'asc')
    .get();

  const events = eventsSnap.docs.map((d) => {
    const e = d.data();
    const { internalNotes, ...pub } = e; // never expose internal notes
    return { id: d.id, ...pub };
  });

  let booking = null;
  if (shipment.bookingId) {
    const bookingSnap = await db.collection('bookings').doc(shipment.bookingId).get();
    if (bookingSnap.exists) {
      const b = bookingSnap.data();
      booking = {
        reference: b.reference,
        pickupCountry: b.pickupCountry,
        destinationCountry: b.destinationCountry,
        shipmentType: b.shipmentType,
        numberOfPackages: b.numberOfPackages,
        weightKg: b.weightKg,
      };
    }
  }

  return json(res, 200, {
    shipment: {
      trackingNumber: shipment.trackingNumber,
      status: shipment.status,
      origin: shipment.origin,
      destination: shipment.destination,
      bookingDate: shipment.bookingDate,
      estimatedDeliveryDate: shipment.estimatedDeliveryDate || null,
      lastUpdate: shipment.lastUpdate,
    },
    events,
    booking,
  });
}
