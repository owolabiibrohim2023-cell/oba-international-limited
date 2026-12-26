import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Package,
  MapPin,
  CalendarDays,
  Clock,
  Phone,
  MessageCircle,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { getShipmentByTracking } from '../lib/store.js';
import { COMPANY } from '../lib/constants.js';
import { formatDate, formatDateTime } from '../lib/utils.js';
import { Spinner, StatusBadge, EmptyState, Notice, LinkButton } from '../components/ui.jsx';
import Timeline from '../components/Timeline.jsx';

export default function Track() {
  const [searchParams] = useSearchParams();
  const [number, setNumber] = useState(searchParams.get('number') || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  async function search(num) {
    const n = (num ?? number).trim();
    if (!n) {
      setError('Please enter a tracking number.');
      return;
    }
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const data = await getShipmentByTracking(n);
      setResult(data);
    } catch {
      setError('Something went wrong while looking up your shipment. Please try again.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const q = searchParams.get('number');
    if (q) search(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const { shipment, events, booking } = result || {};

  return (
    <div className="bg-mist">
      {/* Header */}
      <section className="relative overflow-hidden bg-navy-deep py-16">
        <img src="/hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-right opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/80 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-orange">Track Shipment</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold text-white sm:text-5xl">
            Follow Your Cargo
          </h1>
          <p className="mt-4 max-w-2xl text-white/70">
            Enter the tracking number from your booking confirmation to see live status updates,
            origin, destination and your full shipment timeline.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Search card */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            search();
          }}
          className="rounded-3xl bg-white p-3 shadow-lift"
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Package className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="e.g. OBA-TRK-7X4M2N"
                className="w-full rounded-2xl border border-slate-200 py-3.5 pl-12 pr-4 text-sm font-medium outline-none transition focus:border-navy focus:ring-4 focus:ring-navy/10"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-2xl bg-brand-orange px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-orange/30 transition hover:bg-brand-orange-dark disabled:opacity-60"
            >
              {loading ? <Spinner /> : <Search className="h-4 w-4" />}
              Track Now
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-6">
            <Notice tone="error">{error}</Notice>
          </div>
        )}

        {/* Result */}
        {searched && !loading && !error && !result && (
          <div className="mt-10">
            <EmptyState
              icon={AlertCircle}
              title="Shipment not found"
              text="We couldn't find a shipment with that tracking number. Please check the number and try again, or contact our support team."
              action={
                <a
                  href={COMPANY.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
                >
                  <MessageCircle className="h-4 w-4" />
                  Ask on WhatsApp
                </a>
              }
            />
          </div>
        )}

        {result && shipment && (
          <div className="mt-10 space-y-6 animate-fade-up">
            {/* Summary card */}
            <div className="overflow-hidden rounded-3xl bg-white shadow-card">
              <div className="flex flex-col gap-4 bg-navy px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
                    Tracking Number
                  </p>
                  <p className="font-display text-2xl font-extrabold text-white">
                    {shipment.trackingNumber}
                  </p>
                </div>
                <StatusBadge status={shipment.status} />
              </div>
              <div className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-4">
                <InfoItem icon={MapPin} label="Origin" value={shipment.origin || booking?.pickupCountry || '—'} />
                <InfoItem icon={MapPin} label="Destination" value={shipment.destination || booking?.destinationCountry || '—'} />
                <InfoItem icon={CalendarDays} label="Booking Date" value={formatDate(shipment.bookingDate || booking?.createdAt)} />
                <InfoItem
                  icon={Clock}
                  label="Estimated Delivery"
                  value={shipment.estimatedDeliveryDate ? formatDate(shipment.estimatedDeliveryDate) : 'To be confirmed'}
                />
              </div>
              {booking && (
                <div className="border-t border-slate-100 bg-mist/60 px-6 py-4 text-sm text-slate-600">
                  <span className="font-semibold text-navy-deep">Booking reference:</span> {booking.reference}
                  {' · '}
                  <span className="font-semibold text-navy-deep">Shipment type:</span> {booking.shipmentType}
                  {' · '}
                  <span className="font-semibold text-navy-deep">Packages:</span> {booking.numberOfPackages}
                  {' · '}
                  <span className="font-semibold text-navy-deep">Weight:</span> {booking.weightKg} kg
                </div>
              )}
            </div>

            {/* Timeline */}
            <div className="rounded-3xl bg-white p-6 shadow-card sm:p-8">
              <h2 className="font-display text-xl font-bold text-navy-deep">Shipment Progress</h2>
              <p className="mb-8 mt-1 text-sm text-slate-500">
                Last updated: {formatDateTime(shipment.lastUpdate || events[events.length - 1]?.timestamp)}
              </p>
              <Timeline events={events} currentStatus={shipment.status} />
            </div>

            {/* Full tracking history */}
            {events.length > 0 && (
              <div className="rounded-3xl bg-white p-6 shadow-card sm:p-8">
                <h2 className="font-display text-xl font-bold text-navy-deep">Tracking History</h2>
                <p className="mb-6 mt-1 text-sm text-slate-500">
                  Every update recorded by our team, most recent first.
                </p>
                <ul className="space-y-4">
                  {[...events].reverse().map((evt, i) => (
                    <li
                      key={evt.id || `${evt.status}-${i}`}
                      className="rounded-2xl border border-slate-100 bg-mist/50 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <StatusBadge status={evt.status} />
                        <span className="text-xs font-medium text-slate-500">
                          {formatDateTime(evt.timestamp)}
                        </span>
                      </div>
                      {evt.location && (
                        <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-navy-deep">
                          <MapPin className="h-3.5 w-3.5 text-brand-orange" />
                          {evt.location}
                        </p>
                      )}
                      {evt.description && (
                        <p className="mt-1 text-sm text-slate-600">{evt.description}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Support */}
            <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-brand-orange/30 bg-brand-orange-light p-6 sm:flex-row">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-8 w-8 shrink-0 text-brand-orange" />
                <p className="text-sm text-navy-deep">
                  <strong>Need help with this shipment?</strong>
                  <br />
                  Our support team is ready to assist you.
                </p>
              </div>
              <div className="flex gap-3">
                <a
                  href={`tel:${COMPANY.phoneRaw}`}
                  className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-light"
                >
                  <Phone className="h-4 w-4" />
                  {COMPANY.phoneDisplay}
                </a>
                <a
                  href={COMPANY.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="text-center">
              <LinkButton to="/book" variant="outline-navy">
                Ship Something New
                <ArrowRight className="h-4 w-4" />
              </LinkButton>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mist text-navy">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
        <p className="mt-0.5 truncate text-sm font-bold text-navy-deep" title={value}>
          {value}
        </p>
      </div>
    </div>
  );
}
