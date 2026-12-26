import { Link } from 'react-router-dom';
import { Loader2, Inbox, X, AlertTriangle, Info } from 'lucide-react';
import { classNames } from '../lib/utils.js';
import { DEMO_MODE } from '../lib/store.js';

// ── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ className }) {
  return <Loader2 className={classNames('h-5 w-5 animate-spin', className)} />;
}

// ── Buttons ──────────────────────────────────────────────────────────────────
export function Button({
  variant = 'primary',
  className,
  children,
  ...props
}) {
  const variants = {
    primary:
      'bg-brand-orange text-white hover:bg-brand-orange-dark shadow-lg shadow-brand-orange/30',
    navy: 'bg-navy text-white hover:bg-navy-light shadow-lg shadow-navy/25',
    outline:
      'border-2 border-white/70 text-white hover:bg-white hover:text-navy backdrop-blur',
    'outline-navy': 'border-2 border-navy text-navy hover:bg-navy hover:text-white',
    ghost: 'text-navy hover:bg-mist',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700',
  };
  return (
    <button
      className={classNames(
        'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

// ── Form fields ──────────────────────────────────────────────────────────────
export function Field({ label, error, children, className }) {
  return (
    <label className={classNames('block', className)}>
      <span className="mb-1.5 block text-sm font-semibold text-navy-deep">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

const inputCls =
  'w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-navy focus:ring-4 focus:ring-navy/10';

export function TextInput({ className, ...props }) {
  return <input className={classNames(inputCls, className)} {...props} />;
}

export function TextArea({ className, ...props }) {
  return <textarea className={classNames(inputCls, 'min-h-[100px]', className)} {...props} />;
}

export function Select({ className, children, ...props }) {
  return (
    <select className={classNames(inputCls, className)} {...props}>
      {children}
    </select>
  );
}

// ── Status badge ─────────────────────────────────────────────────────────────
const STATUS_STYLES = {
  'Pending Review': 'bg-amber-100 text-amber-800 border-amber-200',
  'Quotation Sent': 'bg-sky-100 text-sky-800 border-sky-200',
  'Awaiting Payment': 'bg-orange-100 text-orange-800 border-orange-200',
  'Payment Confirmed': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'Shipment Processing': 'bg-indigo-100 text-indigo-800 border-indigo-200',
  'In Transit': 'bg-blue-100 text-blue-800 border-blue-200',
  'Arrived at Destination': 'bg-cyan-100 text-cyan-800 border-cyan-200',
  'Out for Delivery': 'bg-teal-100 text-teal-800 border-teal-200',
  Delivered: 'bg-green-100 text-green-800 border-green-200',
  Cancelled: 'bg-red-100 text-red-700 border-red-200',
  sent: 'bg-sky-100 text-sky-800 border-sky-200',
  paid: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  expired: 'bg-slate-100 text-slate-600 border-slate-200',
  success: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  failed: 'bg-red-100 text-red-700 border-red-200',
  initialized: 'bg-amber-100 text-amber-800 border-amber-200',
  abandoned: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={classNames(
        'inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        cls
      )}
    >
      {status}
    </span>
  );
}

// ── Empty state ──────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-mist text-navy">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="font-display text-lg font-bold text-navy-deep">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// ── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div
        className="absolute inset-0 bg-navy-deep/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        className={classNames(
          'relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-lift animate-fade-up sm:rounded-3xl',
          wide ? 'max-w-3xl' : 'max-w-lg'
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <h3 className="font-display text-lg font-bold text-navy-deep">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-500 transition hover:bg-mist hover:text-navy"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

// ── Section heading ──────────────────────────────────────────────────────────
export function SectionHeading({ eyebrow, title, text, dark }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {eyebrow && (
        <span
          className={classNames(
            'mb-3 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em]',
            dark ? 'bg-white/10 text-brand-orange' : 'bg-brand-orange-light text-brand-orange-dark'
          )}
        >
          {eyebrow}
        </span>
      )}
      <h2
        className={classNames(
          'font-display text-3xl font-extrabold leading-tight sm:text-4xl',
          dark ? 'text-white' : 'text-navy-deep'
        )}
      >
        {title}
      </h2>
      {text && (
        <p className={classNames('mt-4 text-base leading-relaxed', dark ? 'text-white/70' : 'text-slate-600')}>
          {text}
        </p>
      )}
    </div>
  );
}

// ── Demo / config banner ─────────────────────────────────────────────────────
export function DemoBanner() {
  if (!DEMO_MODE) return null;
  return (
    <div className="border-b border-amber-200 bg-amber-50">
      <div className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-2 text-xs text-amber-800 sm:items-center">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
        <p>
          <strong>Demo mode:</strong> Firebase credentials are not configured, so data is stored
          locally in your browser. Add your <code className="rounded bg-amber-100 px-1">VITE_FIREBASE_*</code> variables
          (see <code className="rounded bg-amber-100 px-1">.env.example</code>) to go live.
          Demo logins — Admin: <strong>admin@oba.com / admin123</strong> · Customer:{' '}
          <strong>customer@oba.com / customer123</strong>
        </p>
      </div>
    </div>
  );
}

// ── Info notice ──────────────────────────────────────────────────────────────
export function Notice({ children, tone = 'info' }) {
  const tones = {
    info: 'border-sky-200 bg-sky-50 text-sky-900',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    error: 'border-red-200 bg-red-50 text-red-900',
    warning: 'border-amber-200 bg-amber-50 text-amber-900',
  };
  return (
    <div className={classNames('flex items-start gap-2 rounded-xl border px-4 py-3 text-sm', tones[tone])}>
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

// ── Stat card (dashboards) ───────────────────────────────────────────────────
export function StatCard({ icon: Icon, label, value, sub, accent = 'bg-navy' }) {
  // Long values (e.g. "₦240,500.00") must wrap inside the card, never spill out.
  const isLong = typeof value === 'string' && value.length > 9;
  return (
    <div className="min-w-0 rounded-2xl border border-slate-100 bg-white p-4 shadow-card sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <p
            className={classNames(
              'mt-1 font-display font-extrabold leading-tight text-navy-deep',
              isLong ? 'truncate text-xl xl:text-2xl' : 'text-2xl sm:text-3xl'
            )}
            title={typeof value === 'string' ? value : undefined}
          >
            {value}
          </p>
          {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
        </div>
        <div
          className={classNames(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white sm:h-12 sm:w-12',
            accent
          )}
        >
          <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
        </div>
      </div>
    </div>
  );
}

// ── Link button ──────────────────────────────────────────────────────────────
export function LinkButton({ to, variant = 'primary', className, children }) {
  return (
    <Link
      to={to}
      className={classNames(
        'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all duration-200',
        variant === 'primary' &&
          'bg-brand-orange text-white shadow-lg shadow-brand-orange/30 hover:bg-brand-orange-dark',
        variant === 'navy' && 'bg-navy text-white shadow-lg shadow-navy/25 hover:bg-navy-light',
        variant === 'outline' &&
          'border-2 border-white/70 text-white backdrop-blur hover:bg-white hover:text-navy',
        variant === 'outline-navy' &&
          'border-2 border-navy text-navy hover:bg-navy hover:text-white',
        className
      )}
    >
      {children}
    </Link>
  );
}
