import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Truck,
  CreditCard,
  Settings,
  Mail,
  Search,
  Eye,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Clock,
  DollarSign,
  TrendingUp,
  Send,
  Hash,
  FileText,
  MessageSquare,
  Upload,
} from 'lucide-react';
import {
  listBookings,
  updateBooking,
  listShipments,
  createShipment,
  updateShipment,
  addTrackingEvent,
  listTrackingEvents,
  listQuotations,
  createQuotation,
  listPayments,
  listServices,
  saveService,
  deleteService,
  listFaqs,
  saveFaq,
  deleteFaq,
  getSettings,
  updateSettings,
  listContactMessages,
  createNotification,
  uploadSiteImage,
  DEMO_MODE,
} from '../lib/store.js';
import { BOOKING_STATUSES, CURRENCIES, DEFAULT_SETTINGS } from '../lib/constants.js';
import { genReference, formatDate, formatDateTime, formatMoney, classNames } from '../lib/utils.js';
import {
  Spinner,
  StatusBadge,
  EmptyState,
  StatCard,
  Modal,
  Field,
  TextInput,
  TextArea,
  Select,
  Button,
  Notice,
} from '../components/ui.jsx';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'bookings', label: 'Bookings', icon: Package },
  { id: 'shipments', label: 'Shipments', icon: Truck },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'content', label: 'Website Content', icon: Settings },
  { id: 'messages', label: 'Messages', icon: Mail },
];

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [services, setServices] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [messages, setMessages] = useState([]);

  // `silent` refreshes keep the current tab (and any open modal) mounted, so
  // admin actions don't flash the page back to a full-screen spinner.
  async function load({ silent = true } = {}) {
    if (!silent) setLoading(true);
    try {
      const [b, s, q, p, sv, f, st, m] = await Promise.all([
        listBookings(),
        listShipments(),
        listQuotations(),
        listPayments(),
        listServices(true),
        listFaqs(),
        getSettings(),
        listContactMessages(),
      ]);
      setBookings(b);
      setShipments(s);
      setQuotations(q);
      setPayments(p);
      setServices(sv);
      setFaqs(f);
      setSettings({ ...DEFAULT_SETTINGS, ...st });
      setMessages(m);
    } catch {
      /* keep previous data */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load({ silent: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(() => {
    const revenue = payments
      .filter((p) => p.status === 'success')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    return {
      total: bookings.length,
      pending: bookings.filter((b) => b.status === 'Pending Review').length,
      active: shipments.filter((s) => !['Delivered', 'Cancelled'].includes(s.status)).length,
      delivered: shipments.filter((s) => s.status === 'Delivered').length,
      revenue,
    };
  }, [bookings, shipments, payments]);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-mist">
        <Spinner className="h-8 w-8 text-navy" />
      </div>
    );
  }

  return (
    <div className="bg-mist">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-orange">Admin Dashboard</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-navy-deep">Operations Center</h1>
          {DEMO_MODE && (
            <p className="mt-2 text-sm text-amber-700">
              Demo mode — changes are saved locally in your browser. Connect Firebase to make them live.
            </p>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="h-fit min-w-0 max-w-full rounded-3xl bg-white p-3 shadow-card lg:sticky lg:top-24">
            <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={classNames(
                    'flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition',
                    tab === t.id ? 'bg-navy text-white shadow' : 'text-navy-deep hover:bg-mist'
                  )}
                >
                  <t.icon className="h-4 w-4" />
                  {t.label}
                  {t.id === 'bookings' && stats.pending > 0 && (
                    <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-brand-orange text-[10px] font-bold text-white">
                      {stats.pending}
                    </span>
                  )}
                  {t.id === 'messages' && messages.length > 0 && (
                    <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-brand-orange text-[10px] font-bold text-white">
                      {messages.length}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </aside>

          <main className="min-w-0">
            {tab === 'overview' && (
              <OverviewTab stats={stats} bookings={bookings} payments={payments} onTab={setTab} />
            )}
            {tab === 'bookings' && (
              <BookingsTab bookings={bookings} quotations={quotations} onChange={load} />
            )}
            {tab === 'shipments' && (
              <ShipmentsTab shipments={shipments} bookings={bookings} onChange={load} />
            )}
            {tab === 'payments' && <PaymentsTab payments={payments} />}
            {tab === 'content' && (
              <ContentTab
                services={services}
                faqs={faqs}
                settings={settings}
                onChange={load}
              />
            )}
            {tab === 'messages' && <MessagesTab messages={messages} />}
          </main>
        </div>
      </div>
    </div>
  );
}

// ── Overview ─────────────────────────────────────────────────────────────────
function OverviewTab({ stats, bookings, payments, onTab }) {
  const recentBookings = [...bookings].slice(0, 5);
  const recentPayments = [...payments].slice(0, 5);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Package} label="Total Bookings" value={stats.total} accent="bg-navy" />
        <StatCard icon={Clock} label="Pending Review" value={stats.pending} accent="bg-amber-500" />
        <StatCard icon={Truck} label="Active Shipments" value={stats.active} accent="bg-brand-orange" />
        <StatCard icon={CheckCircle2} label="Delivered" value={stats.delivered} accent="bg-emerald-600" />
        <StatCard
          icon={DollarSign}
          label="Verified Revenue"
          value={formatMoney(stats.revenue, 'NGN')}
          accent="bg-sky-600"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy-deep">Recent Bookings</h2>
            <button onClick={() => onTab('bookings')} className="text-sm font-bold text-brand-orange-dark hover:underline">
              Manage
            </button>
          </div>
          {recentBookings.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No bookings yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {recentBookings.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="text-sm font-bold text-navy-deep">{b.reference}</p>
                    <p className="text-xs text-slate-500">
                      {b.fullName} · {b.destinationCountry} · {formatDate(b.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy-deep">Recent Payments</h2>
            <button onClick={() => onTab('payments')} className="text-sm font-bold text-brand-orange-dark hover:underline">
              View all
            </button>
          </div>
          {recentPayments.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No payments recorded yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {recentPayments.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="text-sm font-bold text-navy-deep">{p.reference}</p>
                    <p className="text-xs text-slate-500">
                      {p.customerEmail} · {formatDateTime(p.paidAt || p.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-navy">{formatMoney(p.amount, p.currency)}</span>
                    <StatusBadge status={p.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Bookings ─────────────────────────────────────────────────────────────────
function BookingsTab({ bookings, quotations, onChange }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [quoteForm, setQuoteForm] = useState({ amount: '', currency: 'NGN', description: '', validUntil: '' });

  const filtered = bookings.filter((b) => {
    if (statusFilter && b.status !== statusFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      return (
        (b.reference || '').toLowerCase().includes(s) ||
        (b.fullName || '').toLowerCase().includes(s) ||
        (b.email || '').toLowerCase().includes(s) ||
        (b.destinationCountry || '').toLowerCase().includes(s)
      );
    }
    return true;
  });

  async function changeStatus(status) {
    if (!selected) return;
    setBusy(true);
    try {
      await updateBooking(selected.id, { status });
      setSelected({ ...selected, status });
      setMsg(`Status updated to "${status}".`);
      onChange();
    } catch {
      setMsg('Unable to update status.');
    } finally {
      setBusy(false);
    }
  }

  async function sendQuotation(e) {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    try {
      await createQuotation({
        bookingId: selected.id,
        reference: selected.reference,
        userId: selected.userId || null,
        amount: Number(quoteForm.amount),
        currency: quoteForm.currency,
        description: quoteForm.description,
        validUntil: quoteForm.validUntil || null,
        status: 'sent',
      });
      await updateBooking(selected.id, { status: 'Quotation Sent' });
      if (selected.userId) {
        await createNotification({
          userId: selected.userId,
          title: 'Quotation ready',
          message: `A quotation has been issued for booking ${selected.reference}. Review it in My Quotations.`,
          type: 'quotation',
        }).catch(() => {});
      }
      setQuoteOpen(false);
      setSelected({ ...selected, status: 'Quotation Sent' });
      setMsg('Quotation created and sent to the customer.');
      onChange();
    } catch {
      setMsg('Unable to create quotation.');
    } finally {
      setBusy(false);
    }
  }

  async function assignTracking() {
    if (!selected) return;
    setBusy(true);
    try {
      const trackingNumber = genReference('OBA-TRK');
      await createShipment({
        trackingNumber,
        bookingId: selected.id,
        reference: selected.reference,
        userId: selected.userId || null,
        origin: `${selected.pickupCountry}`,
        destination: `${selected.destinationCountry}`,
        status: selected.status === 'Payment Confirmed' ? 'Shipment Processing' : selected.status,
        bookingDate: selected.createdAt,
        estimatedDeliveryDate: null,
        lastUpdate: new Date().toISOString(),
      });
      await updateBooking(selected.id, { trackingNumber });
      setTrackingOpen(false);
      setSelected({ ...selected, trackingNumber });
      setMsg(`Tracking number ${trackingNumber} assigned.`);
      onChange();
    } catch {
      setMsg('Unable to assign tracking number.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {msg && <Notice tone="success">{msg}</Notice>}
      <div className="flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-card sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <TextInput className="pl-11" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by reference, name, email or destination..." />
        </div>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="sm:w-56">
          <option value="">All statuses</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Package} title="No bookings found" text="Try adjusting your search or filters." />
      ) : (
        <div className="overflow-hidden rounded-3xl bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-mist/60 text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-4 font-semibold">Reference</th>
                  <th className="px-5 py-4 font-semibold">Customer</th>
                  <th className="px-5 py-4 font-semibold">Route</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id} className="border-b border-slate-50 last:border-0 hover:bg-mist/40">
                    <td className="px-5 py-4 font-bold text-navy-deep">{b.reference}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-700">{b.fullName}</p>
                      <p className="text-xs text-slate-400">{b.email}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {b.pickupCountry} → {b.destinationCountry}
                    </td>
                    <td className="px-5 py-4 text-slate-600">{formatDate(b.createdAt)}</td>
                    <td className="px-5 py-4"><StatusBadge status={b.status} /></td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => { setSelected(b); setMsg(''); }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-navy-light"
                      >
                        <Eye className="h-3.5 w-3.5" /> Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Booking detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? `Booking ${selected.reference}` : ''} wide>
        {selected && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Detail label="Customer" value={`${selected.fullName} · ${selected.email} · ${selected.phone}`} />
              <Detail label="Route" value={`${selected.pickupCountry} → ${selected.destinationCountry}`} />
              <Detail label="Pickup Address" value={selected.pickupAddress} />
              <Detail label="Destination Address" value={selected.destinationAddress} />
              <Detail label="Shipment Type" value={selected.shipmentType} />
              <Detail label="Package" value={`${selected.packageDescription} (${selected.numberOfPackages} pkg, ${selected.weightKg} kg${selected.dimensions ? `, ${selected.dimensions}` : ''})`} />
              <Detail label="Preferred Pickup" value={formatDate(selected.preferredPickupDate)} />
              <Detail label="Tracking Number" value={selected.trackingNumber || 'Not assigned yet'} />
              {selected.additionalInstructions && (
                <Detail label="Instructions" value={selected.additionalInstructions} />
              )}
              {selected.documents?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Documents</p>
                  <ul className="mt-1 space-y-1">
                    {selected.documents.map((d, i) => (
                      <li key={i} className="text-sm text-navy">
                        {d.url ? <a href={d.url} target="_blank" rel="noreferrer" className="hover:underline">{d.name}</a> : d.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {BOOKING_STATUSES.map((s) => (
                  <button
                    key={s}
                    disabled={busy || selected.status === s}
                    onClick={() => changeStatus(s)}
                    className={classNames(
                      'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                      selected.status === s
                        ? 'border-navy bg-navy text-white'
                        : 'border-slate-200 text-slate-600 hover:border-navy hover:text-navy'
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              <Button variant="primary" onClick={() => setQuoteOpen(true)} disabled={busy}>
                <FileText className="h-4 w-4" /> Create Quotation
              </Button>
              {!selected.trackingNumber && (
                <Button variant="navy" onClick={() => setTrackingOpen(true)} disabled={busy}>
                  <Hash className="h-4 w-4" /> Assign Tracking Number
                </Button>
              )}
              {selected.trackingNumber && (
                <Link
                  to={`/track?number=${encodeURIComponent(selected.trackingNumber)}`}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-navy px-6 py-3 text-sm font-semibold text-navy transition hover:bg-navy hover:text-white"
                >
                  <Truck className="h-4 w-4" /> View Tracking
                </Link>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Quotation modal */}
      <Modal open={quoteOpen} onClose={() => setQuoteOpen(false)} title="Create Quotation">
        <form onSubmit={sendQuotation} className="space-y-5">
          <Field label="Amount *">
            <TextInput type="number" min="1" step="0.01" required value={quoteForm.amount} onChange={(e) => setQuoteForm({ ...quoteForm, amount: e.target.value })} placeholder="e.g. 250000" />
          </Field>
          <Field label="Currency">
            <Select value={quoteForm.currency} onChange={(e) => setQuoteForm({ ...quoteForm, currency: e.target.value })}>
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </Field>
          <Field label="Description *">
            <TextArea required value={quoteForm.description} onChange={(e) => setQuoteForm({ ...quoteForm, description: e.target.value })} placeholder="What does this quotation cover?" />
          </Field>
          <Field label="Valid Until (optional)">
            <TextInput type="date" value={quoteForm.validUntil} onChange={(e) => setQuoteForm({ ...quoteForm, validUntil: e.target.value })} />
          </Field>
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? <Spinner /> : <Send className="h-4 w-4" />}
            Create & Send Quotation
          </Button>
        </form>
      </Modal>

      {/* Tracking modal */}
      <Modal open={trackingOpen} onClose={() => setTrackingOpen(false)} title="Assign Tracking Number">
        <p className="text-sm text-slate-600">
          A unique tracking number will be generated and assigned to booking{' '}
          <strong>{selected?.reference}</strong>. A shipment record will be created so you can add
          tracking events.
        </p>
        <div className="mt-5 flex gap-3">
          <Button variant="navy" onClick={assignTracking} disabled={busy} className="flex-1">
            {busy ? <Spinner /> : <Hash className="h-4 w-4" />}
            Generate & Assign
          </Button>
          <Button variant="ghost" onClick={() => setTrackingOpen(false)}>Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-medium text-navy-deep">{value || '—'}</p>
    </div>
  );
}

// ── Shipments ────────────────────────────────────────────────────────────────
function ShipmentsTab({ shipments, bookings, onChange }) {
  const [selected, setSelected] = useState(null);
  const [events, setEvents] = useState([]);
  const [eventForm, setEventForm] = useState({ status: 'In Transit', location: '', description: '', internalNotes: '' });
  const [eta, setEta] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function openShipment(s) {
    setSelected(s);
    setEta(s.estimatedDeliveryDate ? s.estimatedDeliveryDate.slice(0, 10) : '');
    const evts = await listTrackingEvents(s.id);
    setEvents(evts);
  }

  async function addEvent(e) {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    try {
      await addTrackingEvent({
        shipmentId: selected.id,
        status: eventForm.status,
        location: eventForm.location,
        description: eventForm.description,
        internalNotes: eventForm.internalNotes,
        timestamp: new Date().toISOString(),
      });
      await updateShipment(selected.id, {
        status: eventForm.status,
        lastUpdate: new Date().toISOString(),
        ...(eta ? { estimatedDeliveryDate: eta } : {}),
      });
      const booking = bookings.find((b) => b.id === selected.bookingId);
      if (booking) await updateBooking(booking.id, { status: eventForm.status });
      if (selected.userId) {
        await createNotification({
          userId: selected.userId,
          title: 'Shipment update',
          message: `Shipment ${selected.trackingNumber} is now "${eventForm.status}".`,
          type: 'tracking',
        }).catch(() => {});
      }
      setEventForm({ status: 'In Transit', location: '', description: '', internalNotes: '' });
      setMsg('Tracking event added. Customers can now see this update.');
      await openShipment(selected);
      onChange();
    } catch {
      setMsg('Unable to add tracking event.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {msg && <Notice tone="success">{msg}</Notice>}
      {shipments.length === 0 ? (
        <EmptyState icon={Truck} title="No shipments yet" text="Assign a tracking number to a booking to create a shipment." />
      ) : (
        <div className="overflow-hidden rounded-3xl bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-mist/60 text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-4 font-semibold">Tracking Number</th>
                  <th className="px-5 py-4 font-semibold">Route</th>
                  <th className="px-5 py-4 font-semibold">Booking</th>
                  <th className="px-5 py-4 font-semibold">Last Update</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {shipments.map((s) => (
                  <tr key={s.id} className="border-b border-slate-50 last:border-0 hover:bg-mist/40">
                    <td className="px-5 py-4 font-bold text-navy-deep">{s.trackingNumber}</td>
                    <td className="px-5 py-4 text-slate-600">{s.origin} → {s.destination}</td>
                    <td className="px-5 py-4 text-slate-600">{s.reference}</td>
                    <td className="px-5 py-4 text-slate-600">{formatDateTime(s.lastUpdate)}</td>
                    <td className="px-5 py-4"><StatusBadge status={s.status} /></td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => openShipment(s)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-navy-light"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? `Update ${selected.trackingNumber}` : ''} wide>
        {selected && (
          <div className="grid gap-8 lg:grid-cols-2">
            <form onSubmit={addEvent} className="space-y-4">
              <Field label="Status *">
                <Select value={eventForm.status} onChange={(e) => setEventForm({ ...eventForm, status: e.target.value })}>
                  {BOOKING_STATUSES.filter((s) => s !== 'Pending Review' && s !== 'Cancelled').map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Location">
                <TextInput value={eventForm.location} onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })} placeholder="e.g. Departed Lagos, Nigeria" />
              </Field>
              <Field label="Description *">
                <TextArea required value={eventForm.description} onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} placeholder="What happened?" />
              </Field>
              <Field label="Estimated Delivery Date (optional)">
                <TextInput type="date" value={eta} onChange={(e) => setEta(e.target.value)} />
              </Field>
              <Field label="Internal Notes (not shown to customers)">
                <TextInput value={eventForm.internalNotes} onChange={(e) => setEventForm({ ...eventForm, internalNotes: e.target.value })} placeholder="Internal only" />
              </Field>
              <Button type="submit" disabled={busy} className="w-full">
                {busy ? <Spinner /> : <Plus className="h-4 w-4" />}
                Add Tracking Event
              </Button>
            </form>
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Tracking History</p>
              {events.length === 0 ? (
                <p className="text-sm text-slate-500">No events yet.</p>
              ) : (
                <ul className="max-h-96 space-y-3 overflow-y-auto pr-1">
                  {[...events].reverse().map((ev) => (
                    <li key={ev.id} className="rounded-2xl bg-mist p-4">
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge status={ev.status} />
                        <span className="text-xs text-slate-400">{formatDateTime(ev.timestamp)}</span>
                      </div>
                      {ev.location && <p className="mt-2 text-sm font-semibold text-navy-deep">{ev.location}</p>}
                      {ev.description && <p className="mt-1 text-sm text-slate-600">{ev.description}</p>}
                      {ev.internalNotes && <p className="mt-1 text-xs italic text-slate-400">Internal: {ev.internalNotes}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ── Payments ─────────────────────────────────────────────────────────────────
function PaymentsTab({ payments }) {
  const [filter, setFilter] = useState('');
  const filtered = payments.filter((p) => !filter || p.status === filter);
  const revenue = payments.filter((p) => p.status === 'success').reduce((s, p) => s + Number(p.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard icon={TrendingUp} label="Verified Revenue" value={formatMoney(revenue, 'NGN')} accent="bg-emerald-600" />
        <StatCard icon={CreditCard} label="Total Transactions" value={payments.length} accent="bg-navy" />
      </div>
      <div className="flex gap-3">
        <Select value={filter} onChange={(e) => setFilter(e.target.value)} className="sm:w-56">
          <option value="">All statuses</option>
          <option value="success">Success</option>
          <option value="initialized">Initialized</option>
          <option value="failed">Failed</option>
          <option value="abandoned">Abandoned</option>
        </Select>
      </div>
      {filtered.length === 0 ? (
        <EmptyState icon={CreditCard} title="No payments found" text="Verified payments will appear here." />
      ) : (
        <div className="overflow-hidden rounded-3xl bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-mist/60 text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-4 font-semibold">Booking Ref</th>
                  <th className="px-5 py-4 font-semibold">Customer</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Method</th>
                  <th className="px-5 py-4 font-semibold">Paystack Ref</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="border-b border-slate-50 last:border-0 hover:bg-mist/40">
                    <td className="px-5 py-4 font-bold text-navy-deep">{p.reference}</td>
                    <td className="px-5 py-4 text-slate-600">{p.customerEmail}</td>
                    <td className="px-5 py-4 font-bold text-navy">{formatMoney(p.amount, p.currency)}</td>
                    <td className="px-5 py-4 text-slate-600">{p.method || '—'}</td>
                    <td className="px-5 py-4 text-xs text-slate-500">{p.paystackReference || '—'}</td>
                    <td className="px-5 py-4 text-slate-600">{formatDateTime(p.paidAt || p.createdAt)}</td>
                    <td className="px-5 py-4"><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Website content ──────────────────────────────────────────────────────────
function ContentTab({ services, faqs, settings, onChange }) {
  const [msg, setMsg] = useState('');
  const [serviceForm, setServiceForm] = useState(null);
  const [faqForm, setFaqForm] = useState(null);
  const [settingsForm, setSettingsForm] = useState(settings);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError('');
    if (!IMAGE_TYPES.includes(file.type)) {
      setUploadError('Hero images must be JPG, PNG or WebP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Hero images must be smaller than 5 MB.');
      return;
    }
    setUploading(true);
    try {
      const { url } = await uploadSiteImage(file);
      setSettingsForm((f) => ({ ...f, heroImage: url }));
      setMsg('Image uploaded — remember to save your settings.');
    } catch (err) {
      setUploadError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  async function handleService(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await saveService({ ...serviceForm, sortOrder: serviceForm.sortOrder || services.length + 1 });
      setServiceForm(null);
      setMsg('Service saved.');
      onChange();
    } catch {
      setMsg('Unable to save service.');
    } finally {
      setBusy(false);
    }
  }

  async function handleFaq(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await saveFaq({ ...faqForm, sortOrder: faqForm.sortOrder || faqs.length + 1 });
      setFaqForm(null);
      setMsg('FAQ saved.');
      onChange();
    } catch {
      setMsg('Unable to save FAQ.');
    } finally {
      setBusy(false);
    }
  }

  function setTrustItem(index, key, value) {
    setSettingsForm((f) => {
      const items = [...(f.trustItems || [])];
      items[index] = { ...(items[index] || {}), [key]: value };
      return { ...f, trustItems: items };
    });
  }

  async function handleSettings(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await updateSettings(settingsForm);
      setMsg('Website settings saved. Changes are now live.');
      onChange();
    } catch {
      setMsg('Unable to save settings.');
    } finally {
      setBusy(false);
    }
  }

  async function removeService(id) {
    if (!window.confirm('Delete this service?')) return;
    await deleteService(id);
    setMsg('Service deleted.');
    onChange();
  }

  async function removeFaq(id) {
    if (!window.confirm('Delete this FAQ?')) return;
    await deleteFaq(id);
    setMsg('FAQ deleted.');
    onChange();
  }

  return (
    <div className="space-y-8">
      {msg && <Notice tone="success">{msg}</Notice>}

      {/* Services */}
      <section className="rounded-3xl bg-white p-6 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-navy-deep">Services</h2>
          <Button variant="navy" className="px-4 py-2 text-xs" onClick={() => setServiceForm({ name: '', tagline: '', description: '', icon: 'Package', active: true })}>
            <Plus className="h-4 w-4" /> Add Service
          </Button>
        </div>
        <div className="mt-5 space-y-3">
          {services.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-mist px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-navy-deep">
                  {s.name} {!s.active && <span className="ml-1 text-xs font-semibold text-slate-400">(hidden)</span>}
                </p>
                <p className="truncate text-xs text-slate-500">{s.tagline}</p>
              </div>
              <button onClick={() => setServiceForm({ ...s })} className="rounded-full bg-white p-2 text-navy shadow-sm transition hover:bg-navy hover:text-white" aria-label="Edit service">
                <Pencil className="h-4 w-4" />
              </button>
              <button onClick={() => removeService(s.id)} className="rounded-full bg-white p-2 text-red-500 shadow-sm transition hover:bg-red-500 hover:text-white" aria-label="Delete service">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="rounded-3xl bg-white p-6 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-navy-deep">FAQs</h2>
          <Button variant="navy" className="px-4 py-2 text-xs" onClick={() => setFaqForm({ question: '', answer: '' })}>
            <Plus className="h-4 w-4" /> Add FAQ
          </Button>
        </div>
        <div className="mt-5 space-y-3">
          {faqs.map((f) => (
            <div key={f.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-mist px-4 py-3">
              <p className="min-w-0 flex-1 truncate text-sm font-semibold text-navy-deep">{f.question}</p>
              <button onClick={() => setFaqForm({ ...f })} className="rounded-full bg-white p-2 text-navy shadow-sm transition hover:bg-navy hover:text-white" aria-label="Edit FAQ">
                <Pencil className="h-4 w-4" />
              </button>
              <button onClick={() => removeFaq(f.id)} className="rounded-full bg-white p-2 text-red-500 shadow-sm transition hover:bg-red-500 hover:text-white" aria-label="Delete FAQ">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Site settings */}
      <section className="rounded-3xl bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-navy-deep">Homepage & Company Settings</h2>
        <p className="mt-1 text-sm text-slate-500">
          Edit hero text and company content. Only verified information should be published.
        </p>
        <form onSubmit={handleSettings} className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Hero Eyebrow">
            <TextInput value={settingsForm.heroEyebrow || ''} onChange={(e) => setSettingsForm({ ...settingsForm, heroEyebrow: e.target.value })} />
          </Field>
          <Field label="Hero Title (part 1)">
            <TextInput value={settingsForm.heroTitleA || ''} onChange={(e) => setSettingsForm({ ...settingsForm, heroTitleA: e.target.value })} />
          </Field>
          <Field label="Hero Title (highlighted part)">
            <TextInput value={settingsForm.heroTitleB || ''} onChange={(e) => setSettingsForm({ ...settingsForm, heroTitleB: e.target.value })} />
          </Field>
          <Field label="Hero Image">
            <div className="space-y-2">
              <TextInput
                value={settingsForm.heroImage || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, heroImage: e.target.value })}
                placeholder="/hero.jpg"
              />
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy-light">
                  {uploading ? <Spinner className="h-3.5 w-3.5" /> : <Upload className="h-3.5 w-3.5" />}
                  {uploading ? 'Uploading…' : 'Upload image'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleImageUpload}
                    disabled={uploading}
                  />
                </label>
                <span className="text-xs text-slate-500">JPG, PNG or WebP · max 5 MB</span>
              </div>
              {uploadError && <p className="text-xs font-medium text-red-600">{uploadError}</p>}
              {settingsForm.heroImage && (
                <img
                  src={settingsForm.heroImage}
                  alt="Hero preview"
                  className="mt-1 h-24 w-full rounded-xl object-cover"
                />
              )}
            </div>
          </Field>
          <Field label="Hero Subtitle" className="sm:col-span-2">
            <TextArea value={settingsForm.heroSubtitle || ''} onChange={(e) => setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })} />
          </Field>
          <Field label="Tagline (line 1)">
            <TextInput
              value={settingsForm.heroTaglineA || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, heroTaglineA: e.target.value })}
              placeholder="Connecting Worlds."
            />
          </Field>
          <Field label="Tagline (line 2)">
            <TextInput
              value={settingsForm.heroTaglineB || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, heroTaglineB: e.target.value })}
              placeholder="Delivering Trust."
            />
          </Field>
          <Field label="Secondary Button Label">
            <TextInput
              value={settingsForm.heroCtaSecondary || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, heroCtaSecondary: e.target.value })}
              placeholder="Watch Our Services"
            />
          </Field>
          <Field label="Carrier Strip Label">
            <TextInput
              value={settingsForm.trustedCarriersLabel || ''}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, trustedCarriersLabel: e.target.value })
              }
              placeholder="Trusted Global Carriers"
            />
          </Field>
          <Field label="Trusted Carriers (comma separated)" className="sm:col-span-2">
            <TextInput
              value={settingsForm.trustedCarriers || ''}
              onChange={(e) => setSettingsForm({ ...settingsForm, trustedCarriers: e.target.value })}
              placeholder="Leave empty to hide — e.g. DHL, FedEx, Aramex, UPS"
            />
            <p className="mt-1.5 text-xs font-medium text-amber-700">
              Only list carriers you have confirmed partnerships with. The strip is hidden while
              this field is empty, and each name is shown as a text badge — add official logos only
              if you have permission to use them.
            </p>
          </Field>

          <div className="sm:col-span-2">
            <p className="text-sm font-semibold text-navy-deep">Hero Trust Bar</p>
            <p className="mb-3 mt-1 text-xs text-slate-500">
              Four items shown along the bottom of the homepage hero. Verify any claims before
              publishing.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {(settingsForm.trustItems || []).map((item, i) => (
                <div key={i} className="rounded-2xl bg-mist p-4">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Item {i + 1}
                  </p>
                  <div className="space-y-2">
                    <TextInput
                      value={item.title || ''}
                      onChange={(e) => setTrustItem(i, 'title', e.target.value)}
                      placeholder="Title"
                    />
                    <TextInput
                      value={item.text || ''}
                      onChange={(e) => setTrustItem(i, 'text', e.target.value)}
                      placeholder="Supporting line (optional)"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Field label="Default Currency">
            <Select value={settingsForm.currency || 'NGN'} onChange={(e) => setSettingsForm({ ...settingsForm, currency: e.target.value })}>
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </Field>
          <div className="flex items-end">
            <Button type="submit" disabled={busy}>
              {busy ? <Spinner /> : <CheckCircle2 className="h-4 w-4" />}
              Save Settings
            </Button>
          </div>
        </form>
      </section>

      {/* Service modal */}
      <Modal open={!!serviceForm} onClose={() => setServiceForm(null)} title={serviceForm?.id ? 'Edit Service' : 'Add Service'}>
        {serviceForm && (
          <form onSubmit={handleService} className="space-y-4">
            <Field label="Service Name *">
              <TextInput required value={serviceForm.name} onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })} />
            </Field>
            <Field label="Tagline">
              <TextInput value={serviceForm.tagline} onChange={(e) => setServiceForm({ ...serviceForm, tagline: e.target.value })} />
            </Field>
            <Field label="Description">
              <TextArea value={serviceForm.description} onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })} />
            </Field>
            <Field label="Icon">
              <Select value={serviceForm.icon} onChange={(e) => setServiceForm({ ...serviceForm, icon: e.target.value })}>
                {['Plane', 'Ship', 'Truck', 'Package', 'Globe', 'ShieldCheck', 'Radar', 'Headphones', 'FileCheck2'].map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </Select>
            </Field>
            <label className="flex items-center gap-2 text-sm font-semibold text-navy-deep">
              <input type="checkbox" checked={serviceForm.active !== false} onChange={(e) => setServiceForm({ ...serviceForm, active: e.target.checked })} className="h-4 w-4 rounded accent-[#082B5B]" />
              Active (visible on website)
            </label>
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? <Spinner /> : <CheckCircle2 className="h-4 w-4" />} Save Service
            </Button>
          </form>
        )}
      </Modal>

      {/* FAQ modal */}
      <Modal open={!!faqForm} onClose={() => setFaqForm(null)} title={faqForm?.id ? 'Edit FAQ' : 'Add FAQ'}>
        {faqForm && (
          <form onSubmit={handleFaq} className="space-y-4">
            <Field label="Question *">
              <TextInput required value={faqForm.question} onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })} />
            </Field>
            <Field label="Answer *">
              <TextArea required value={faqForm.answer} onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })} />
            </Field>
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? <Spinner /> : <CheckCircle2 className="h-4 w-4" />} Save FAQ
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}

// ── Messages ─────────────────────────────────────────────────────────────────
function MessagesTab({ messages }) {
  if (messages.length === 0) {
    return <EmptyState icon={MessageSquare} title="No messages yet" text="Messages sent through the contact form will appear here." />;
  }
  return (
    <div className="space-y-4">
      {messages.map((m) => (
        <div key={m.id} className="rounded-3xl bg-white p-6 shadow-card">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-display text-base font-bold text-navy-deep">{m.subject}</p>
              <p className="text-sm text-slate-500">
                {m.name} · {m.email}
                {m.phone ? ` · ${m.phone}` : ''}
              </p>
            </div>
            <span className="text-xs text-slate-400">{formatDateTime(m.createdAt)}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{m.message}</p>
          <a
            href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy-light"
          >
            <Mail className="h-3.5 w-3.5" /> Reply by Email
          </a>
        </div>
      ))}
    </div>
  );
}
