import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Truck,
  Search,
  FileText,
  CreditCard,
  User,
  LogOut,
  Bell,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import {
  listBookings,
  listShipments,
  listQuotations,
  listPayments,
  listNotifications,
  markNotificationRead,
} from '../lib/store.js';
import { initiatePayment, verifyPaymentReturn } from '../lib/payments.js';
import { formatDate, formatDateTime, formatMoney, classNames } from '../lib/utils.js';
import {
  Spinner,
  StatusBadge,
  EmptyState,
  StatCard,
  Modal,
  Field,
  TextInput,
  Button,
  Notice,
} from '../components/ui.jsx';
import Timeline from '../components/Timeline.jsx';
import { getShipmentByTracking } from '../lib/store.js';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'bookings', label: 'My Bookings', icon: Package },
  { id: 'shipments', label: 'My Shipments', icon: Truck },
  { id: 'track', label: 'Track Shipment', icon: Search },
  { id: 'quotations', label: 'My Quotations', icon: FileText },
  { id: 'payments', label: 'Payment History', icon: CreditCard },
  { id: 'profile', label: 'Profile', icon: User },
];

export default function CustomerDashboard() {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ bookings: [], shipments: [], quotations: [], payments: [], notifications: [] });
  const [paying, setPaying] = useState(null);
  const [payError, setPayError] = useState('');
  const [paySuccess, setPaySuccess] = useState('');
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [profileForm, setProfileForm] = useState({ fullName: user?.fullName || '', phone: user?.phone || '' });
  const [profileMsg, setProfileMsg] = useState('');

  // `silent` refreshes keep the current tab mounted (no full-page spinner) —
  // used after payments, profile saves and other background refreshes.
  async function load({ silent = true } = {}) {
    if (!user) return;
    if (!silent) setLoading(true);
    try {
      const [bookings, shipments, quotations, payments, notifications] = await Promise.all([
        listBookings({ userId: user.id }),
        listShipments({ userId: user.id }),
        listQuotations({ userId: user.id }),
        listPayments({ userId: user.id }),
        listNotifications(user.id),
      ]);
      setData({ bookings, shipments, quotations, payments, notifications });
    } catch {
      /* keep previous data */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load({ silent: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Handle return from Paystack
  useEffect(() => {
    const trxref = searchParams.get('trxref') || searchParams.get('reference');
    if (trxref) {
      verifyPaymentReturn(trxref)
        .then(() => {
          setPaySuccess('Payment verified successfully. Your booking status has been updated.');
          setTab('payments');
          load();
        })
        .catch((e) => setPayError(e.message || 'Payment verification failed. Please contact support.'))
        .finally(() => {
          window.history.replaceState({}, '', window.location.pathname);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  async function handlePay(quotation) {
    const booking = data.bookings.find((b) => b.id === quotation.bookingId);
    if (!booking) {
      setPayError('Booking not found for this quotation.');
      return;
    }
    setPaying(quotation.id);
    setPayError('');
    try {
      const result = await initiatePayment({ quotation, booking, user });
      if (result.authorizationUrl) {
        window.location.href = result.authorizationUrl;
      } else {
        setPaySuccess(`Payment of ${formatMoney(quotation.amount, quotation.currency)} confirmed for ${booking.reference}.`);
        await load();
      }
    } catch (e) {
      setPayError(e.message || 'Unable to start payment. Please try again.');
    } finally {
      setPaying(null);
    }
  }

  async function viewShipment(shipment) {
    const detail = await getShipmentByTracking(shipment.trackingNumber);
    setSelectedShipment(detail || { shipment, events: [], booking: null });
  }

  async function saveProfile(e) {
    e.preventDefault();
    setProfileMsg('');
    try {
      await updateProfile({ fullName: profileForm.fullName.trim(), phone: profileForm.phone.trim() });
      setProfileMsg('Profile updated successfully.');
    } catch {
      setProfileMsg('Unable to update profile. Please try again.');
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  const unread = data.notifications.filter((n) => !n.read).length;
  const activeShipments = data.shipments.filter(
    (s) => !['Delivered', 'Cancelled'].includes(s.status)
  ).length;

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
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-orange">Customer Dashboard</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-navy-deep">
              Welcome, {user?.fullName?.split(' ')[0] || 'Customer'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-orange/30 transition hover:bg-brand-orange-dark"
            >
              <Package className="h-4 w-4" />
              New Booking
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full border-2 border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>

        {paySuccess && (
          <div className="mb-5">
            <Notice tone="success">{paySuccess}</Notice>
          </div>
        )}
        {payError && (
          <div className="mb-5">
            <Notice tone="error">{payError}</Notice>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          {/* Sidebar */}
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
                  {t.id === 'overview' && unread > 0 && (
                    <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-brand-orange text-[10px] font-bold text-white">
                      {unread}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <main className="min-w-0">
            {tab === 'overview' && (
              <Overview
                data={data}
                activeShipments={activeShipments}
                onTab={setTab}
                onRead={async (id) => {
                  await markNotificationRead(id);
                  load();
                }}
              />
            )}

            {tab === 'bookings' && (
              <div className="space-y-4">
                {data.bookings.length === 0 ? (
                  <EmptyState
                    icon={Package}
                    title="No bookings yet"
                    text="Submit your first shipment request and it will appear here."
                    action={
                      <Link to="/book" className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-5 py-2.5 text-sm font-bold text-white">
                        Book a Shipment <ArrowRight className="h-4 w-4" />
                      </Link>
                    }
                  />
                ) : (
                  data.bookings.map((b) => (
                    <div key={b.id} className="rounded-3xl bg-white p-5 shadow-card">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-lg font-bold text-navy-deep">{b.reference}</p>
                          <p className="text-sm text-slate-500">
                            {b.pickupCountry} → {b.destinationCountry} · {b.shipmentType}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Submitted {formatDate(b.createdAt)} · {b.numberOfPackages} package(s) · {b.weightKg} kg
                          </p>
                        </div>
                        <StatusBadge status={b.status} />
                      </div>
                      {b.trackingNumber && (
                        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-mist px-4 py-3">
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Tracking Number
                          </span>
                          <span className="font-display font-bold text-navy">{b.trackingNumber}</span>
                          <Link to={`/track?number=${encodeURIComponent(b.trackingNumber)}`} className="ml-auto inline-flex items-center gap-1 text-sm font-bold text-brand-orange-dark hover:underline">
                            Track <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'shipments' && (
              <div className="space-y-4">
                {data.shipments.length === 0 ? (
                  <EmptyState icon={Truck} title="No shipments yet" text="Your shipments will appear here once a tracking number is assigned to your booking." />
                ) : (
                  data.shipments.map((s) => (
                    <div key={s.id} className="rounded-3xl bg-white p-5 shadow-card">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-lg font-bold text-navy-deep">{s.trackingNumber}</p>
                          <p className="text-sm text-slate-500">
                            {s.origin} → {s.destination}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Booking {s.reference} · Booked {formatDate(s.bookingDate)}
                          </p>
                        </div>
                        <StatusBadge status={s.status} />
                      </div>
                      <div className="mt-4 flex gap-3">
                        <button
                          onClick={() => viewShipment(s)}
                          className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy-light"
                        >
                          <Eye className="h-3.5 w-3.5" /> View Progress
                        </button>
                        <Link
                          to={`/track?number=${encodeURIComponent(s.trackingNumber)}`}
                          className="inline-flex items-center gap-2 rounded-full border-2 border-navy px-4 py-2 text-xs font-bold text-navy transition hover:bg-navy hover:text-white"
                        >
                          Public Tracking Page
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'track' && <TrackTab />}

            {tab === 'quotations' && (
              <div className="space-y-4">
                {data.quotations.length === 0 ? (
                  <EmptyState icon={FileText} title="No quotations yet" text="Quotations issued for your bookings will appear here." />
                ) : (
                  data.quotations.map((q) => (
                    <div key={q.id} className="rounded-3xl bg-white p-5 shadow-card">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-lg font-bold text-navy-deep">{q.reference}</p>
                          <p className="mt-1 max-w-lg text-sm text-slate-600">{q.description}</p>
                          <p className="mt-1 text-xs text-slate-400">
                            Issued {formatDate(q.createdAt)}
                            {q.validUntil && ` · Valid until ${formatDate(q.validUntil)}`}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-display text-2xl font-extrabold text-navy">
                            {formatMoney(q.amount, q.currency)}
                          </p>
                          <StatusBadge status={q.status} />
                        </div>
                      </div>
                      {q.status === 'sent' && (
                        <button
                          onClick={() => handlePay(q)}
                          disabled={paying === q.id}
                          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-orange/30 transition hover:bg-brand-orange-dark disabled:opacity-60 sm:w-auto"
                        >
                          {paying === q.id ? <Spinner /> : <CreditCard className="h-4 w-4" />}
                          {paying === q.id ? 'Processing...' : 'Pay Now'}
                        </button>
                      )}
                      {q.status === 'paid' && (
                        <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-emerald-600">
                          <CheckCircle2 className="h-4 w-4" /> Paid — shipment processing underway.
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'payments' && (
              <div className="overflow-hidden rounded-3xl bg-white shadow-card">
                {data.payments.length === 0 ? (
                  <div className="p-6">
                    <EmptyState icon={CreditCard} title="No payments yet" text="Your verified payment history will appear here." />
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-100 bg-mist/60 text-xs uppercase tracking-wider text-slate-400">
                          <th className="px-5 py-4 font-semibold">Reference</th>
                          <th className="px-5 py-4 font-semibold">Amount</th>
                          <th className="px-5 py-4 font-semibold">Method</th>
                          <th className="px-5 py-4 font-semibold">Date</th>
                          <th className="px-5 py-4 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.payments.map((p) => (
                          <tr key={p.id} className="border-b border-slate-50 last:border-0 hover:bg-mist/40">
                            <td className="px-5 py-4 font-semibold text-navy-deep">{p.reference}</td>
                            <td className="px-5 py-4 font-bold text-navy">{formatMoney(p.amount, p.currency)}</td>
                            <td className="px-5 py-4 text-slate-600">{p.method || '—'}</td>
                            <td className="px-5 py-4 text-slate-600">{formatDateTime(p.paidAt || p.createdAt)}</td>
                            <td className="px-5 py-4"><StatusBadge status={p.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {tab === 'profile' && (
              <div className="rounded-3xl bg-white p-6 shadow-card sm:p-8">
                <h2 className="font-display text-xl font-bold text-navy-deep">My Profile</h2>
                <p className="mt-1 text-sm text-slate-500">Your account email is {user?.email}</p>
                {profileMsg && (
                  <div className="mt-4">
                    <Notice tone="success">{profileMsg}</Notice>
                  </div>
                )}
                <form onSubmit={saveProfile} className="mt-6 grid gap-5 sm:grid-cols-2">
                  <Field label="Full Name">
                    <TextInput value={profileForm.fullName} onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })} />
                  </Field>
                  <Field label="Phone Number">
                    <TextInput value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
                  </Field>
                  <div className="sm:col-span-2">
                    <Button type="submit">Save Changes</Button>
                  </div>
                </form>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Shipment detail modal */}
      <Modal open={!!selectedShipment} onClose={() => setSelectedShipment(null)} title="Shipment Progress" wide>
        {selectedShipment && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display text-xl font-extrabold text-navy-deep">
                  {selectedShipment.shipment.trackingNumber}
                </p>
                <p className="text-sm text-slate-500">
                  {selectedShipment.shipment.origin} → {selectedShipment.shipment.destination}
                </p>
              </div>
              <StatusBadge status={selectedShipment.shipment.status} />
            </div>
            <Timeline events={selectedShipment.events} currentStatus={selectedShipment.shipment.status} />
          </div>
        )}
      </Modal>
    </div>
  );
}

function Overview({ data, activeShipments, onTab, onRead }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Package} label="My Bookings" value={data.bookings.length} accent="bg-navy" />
        <StatCard icon={Truck} label="Active Shipments" value={activeShipments} accent="bg-brand-orange" />
        <StatCard
          icon={FileText}
          label="Quotations"
          value={data.quotations.filter((q) => q.status === 'sent').length}
          sub="awaiting payment"
          accent="bg-sky-600"
        />
        <StatCard
          icon={CreditCard}
          label="Payments Made"
          value={data.payments.filter((p) => p.status === 'success').length}
          accent="bg-emerald-600"
        />
      </div>

      {/* Notifications */}
      <div className="rounded-3xl bg-white p-6 shadow-card">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-deep">
          <Bell className="h-5 w-5 text-brand-orange" /> Notifications
        </h2>
        {data.notifications.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No notifications yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {data.notifications.slice(0, 6).map((n) => (
              <li key={n.id} className="flex items-start gap-3 py-3">
                <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? 'bg-slate-200' : 'bg-brand-orange'}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-navy-deep">{n.title}</p>
                  <p className="text-sm text-slate-600">{n.message}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{formatDateTime(n.createdAt)}</p>
                </div>
                {!n.read && (
                  <button onClick={() => onRead(n.id)} className="shrink-0 text-xs font-bold text-brand-orange-dark hover:underline">
                    Mark read
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Recent bookings */}
      <div className="rounded-3xl bg-white p-6 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-navy-deep">Recent Bookings</h2>
          <button onClick={() => onTab('bookings')} className="text-sm font-bold text-brand-orange-dark hover:underline">
            View all
          </button>
        </div>
        {data.bookings.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No bookings yet. Start your first shipment today.</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {data.bookings.slice(0, 4).map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-bold text-navy-deep">{b.reference}</p>
                  <p className="text-xs text-slate-500">
                    {b.pickupCountry} → {b.destinationCountry} · {formatDate(b.createdAt)}
                  </p>
                </div>
                <StatusBadge status={b.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function TrackTab() {
  const [number, setNumber] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function search(e) {
    e.preventDefault();
    if (!number.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await getShipmentByTracking(number.trim());
      if (!data) setError('No shipment found with that tracking number.');
      setResult(data);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={search} className="rounded-3xl bg-white p-4 shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <TextInput className="pl-11" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="Enter tracking number..." />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? <Spinner /> : <Search className="h-4 w-4" />}
            Track
          </Button>
        </div>
      </form>
      {error && <Notice tone="error">{error}</Notice>}
      {result && (
        <div className="rounded-3xl bg-white p-6 shadow-card animate-fade-up">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-xl font-extrabold text-navy-deep">{result.shipment.trackingNumber}</p>
              <p className="text-sm text-slate-500">
                {result.shipment.origin} → {result.shipment.destination}
              </p>
            </div>
            <StatusBadge status={result.shipment.status} />
          </div>
          <Timeline events={result.events} currentStatus={result.shipment.status} />
        </div>
      )}
      {!result && !error && (
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
          <Clock className="h-5 w-5 shrink-0 text-navy" />
          Enter any of your tracking numbers to see live progress. You can also use the public
          tracking page anytime.
        </div>
      )}
    </div>
  );
}
