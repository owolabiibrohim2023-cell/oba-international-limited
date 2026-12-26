import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Package,
  CalendarDays,
  CreditCard,
  MapPin,
  ArrowRight,
  PlayCircle,
  Plane,
  Ship,
  Truck,
  Globe,
  ShieldCheck,
  Radar,
  Headphones,
  FileCheck2,
  ChevronDown,
  Phone,
  MessageCircle,
  ClipboardList,
  FileText,
  BadgeCheck,
  CreditCard as CardIcon,
  Hash,
  LineChart,
  CheckCircle2,
} from 'lucide-react';
import { getSettings, listServices, listFaqs } from '../lib/store.js';
import { DEFAULT_SETTINGS, COMPANY } from '../lib/constants.js';
import { SectionHeading, LinkButton, Spinner } from '../components/ui.jsx';
import { classNames } from '../lib/utils.js';

const ICONS = {
  Plane,
  Ship,
  Truck,
  Package,
  Globe,
  ShieldCheck,
  Radar,
  Headphones,
  FileCheck2,
};

function iconFor(name, fallback = Package) {
  return ICONS[name] || fallback;
}

// ── Hero ─────────────────────────────────────────────────────────────────────
function Hero({ settings }) {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [tab, setTab] = useState('track');
  const navigate = useNavigate();

  function submitTrack(e) {
    e.preventDefault();
    const num = trackingNumber.trim();
    if (num) navigate(`/track?number=${encodeURIComponent(num)}`);
  }

  const highlight = (settings.heroTitleB || '').trim();
  const [firstWord, ...restWords] = highlight.split(/\s+/);

  return (
    <section className="relative isolate overflow-hidden bg-hero-blue">
      {/* Background photography */}
      <div className="absolute inset-0">
        <img
          src={settings.heroImage || '/hero-v2.jpg'}
          alt="Cargo aircraft, container ship and freight truck in transit"
          className="h-full w-full object-cover object-[66%_42%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B3A6E] from-15% via-[#0B3A6E]/72 via-40% to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A3364]/55 via-transparent to-transparent" />
      </div>

      {/* White wave sweeping in from the top-left under the navigation */}
      <svg
        className="pointer-events-none absolute left-0 top-0 h-10 w-[52%] text-white sm:h-12"
        viewBox="0 0 900 60"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path fill="currentColor" d="M0 0h700c-90 22-210 46-360 50C210 54 90 34 0 12V0Z" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-12 lg:px-8 lg:pt-12">
        <div className="flex items-start justify-between gap-10">
          <div className="w-full max-w-3xl animate-fade-up">
            {/* Eyebrow */}
            <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.32em] text-white/80 sm:text-xs">
              {settings.heroEyebrow}
              <span className="h-px w-16 bg-white/50" />
            </p>

            {/* Headline */}
            <h1 className="mt-4 font-display text-[30px] font-extrabold leading-[1.06] tracking-tight text-white sm:text-[44px] sm:leading-[1.04] lg:text-[54px] xl:text-[60px]">
              {settings.heroTitleA}{' '}
              <span className="sm:block">
                <span className="text-brand-orange">{firstWord}</span>{' '}
                {restWords.join(' ')}
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/85 sm:text-lg">
              {settings.heroSubtitle}
            </p>

            {/* CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4">
              <Link
                to="/book"
                className="inline-flex items-center gap-2.5 rounded-full bg-brand-orange px-6 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(255,133,0,0.7)] transition hover:bg-brand-orange-dark sm:px-7"
              >
                <Package className="h-5 w-5" />
                Book a Shipment
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-2.5 rounded-full border-2 border-white/80 px-6 py-3 text-sm font-bold text-white transition hover:bg-white hover:text-navy sm:px-7 sm:py-3.5"
              >
                <PlayCircle className="h-5 w-5" />
                {settings.heroCtaSecondary || 'Watch Our Services'}
              </Link>
            </div>

            {/* Tracking / quick actions card */}
            <div className="mt-8 max-w-xl rounded-3xl bg-white p-2.5 shadow-[0_24px_50px_-18px_rgba(4,26,56,0.55)]">
              <div className="flex gap-1 rounded-2xl bg-mist p-1.5">
                {[
                  { id: 'track', label: 'Track Shipment', icon: Package },
                  { id: 'book', label: 'Book a Shipment', icon: CalendarDays },
                  { id: 'pay', label: 'Make Payment', icon: CreditCard },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={classNames(
                      'flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-[11px] font-bold transition sm:text-sm',
                      tab === t.id
                        ? 'bg-navy text-white shadow'
                        : 'text-navy-deep hover:bg-white'
                    )}
                  >
                    <t.icon className="h-4 w-4 shrink-0" />
                    <span className="hidden sm:inline">{t.label}</span>
                    <span className="sm:hidden">{t.label.split(' ')[0]}</span>
                  </button>
                ))}
              </div>

              {tab === 'track' && (
                <form onSubmit={submitTrack} className="flex flex-col gap-2 p-2 sm:flex-row">
                  <div className="relative flex-1">
                    <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="Enter your tracking number..."
                      aria-label="Tracking number"
                      className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm outline-none transition focus:border-navy focus:ring-4 focus:ring-navy/10 sm:py-3.5"
                    />
                  </div>
                  <button
                    type="submit"
                    className="flex items-center justify-center gap-2 rounded-2xl bg-brand-orange px-7 py-3 text-sm font-bold text-white shadow-lg shadow-brand-orange/30 transition hover:bg-brand-orange-dark sm:py-3.5"
                  >
                    <Search className="h-4 w-4" />
                    Track Now
                  </button>
                </form>
              )}
              {tab === 'book' && (
                <div className="p-2">
                  <Link
                    to="/book"
                    className="flex items-center justify-center gap-2 rounded-2xl bg-brand-orange px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-orange/30 transition hover:bg-brand-orange-dark"
                  >
                    <CalendarDays className="h-4 w-4" />
                    Start a New Booking
                  </Link>
                </div>
              )}
              {tab === 'pay' && (
                <div className="p-2">
                  <Link
                    to="/dashboard"
                    className="flex items-center justify-center gap-2 rounded-2xl bg-brand-orange px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-orange/30 transition hover:bg-brand-orange-dark"
                  >
                    <CreditCard className="h-4 w-4" />
                    View My Quotations & Pay
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Handwritten brand line */}
          <div className="hidden shrink-0 text-right lg:-mt-6 lg:block xl:-mt-10">
            <p className="font-script text-[30px] leading-[1.05] text-[#0B2B52] [text-shadow:0_1px_0_rgba(255,255,255,0.55),0_2px_10px_rgba(255,255,255,0.45)] xl:text-[38px]">
              {settings.heroTaglineA}
              <br />
              {settings.heroTaglineB}
            </p>
            <svg
              viewBox="0 0 240 16"
              className="ml-auto mt-0.5 h-3 w-36 text-brand-orange xl:w-40"
              aria-hidden="true"
            >
              <path
                d="M3 11c46-9 96-11 148-6 26 3 52 7 86 2"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Trust band */}
      <TrustBar settings={settings} />

      {/* Soft white wave closing the hero */}
      <div className="relative bg-[#0A3364]">
      <svg
        className="relative block h-12 w-full text-white sm:h-16"
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M0 60V26c200-20 420-26 720-16 300 10 520 22 720 4v46H0Z"
        />
      </svg>
      </div>
    </section>
  );
}

// ── Trust band (bottom of the hero) ──────────────────────────────────────────
function TrustBar({ settings }) {
  const carriers = String(settings.trustedCarriers || '')
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);

  return (
    <div className="relative mt-10 border-t border-white/15 bg-[#0A3364]/85 backdrop-blur-sm">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-7 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:gap-0 lg:px-8">
        {settings.trustItems.map((item, i) => {
          const Icon = iconFor(item.icon, Globe);
          return (
            <div
              key={i}
              className={classNames(
                'flex items-center gap-4',
                i > 0 && 'lg:border-l lg:border-white/15 lg:pl-8'
              )}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/95">
                <Icon className="h-8 w-8" strokeWidth={1.6} />
              </span>
              <div className="min-w-0">
                <p className="font-display text-[15px] font-bold text-white">{item.title}</p>
                {item.type === 'carriers' && carriers.length > 0 ? (
                  <>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {carriers.map((c) => (
                        <span
                          key={c}
                          className="rounded bg-white px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-navy"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                    <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-white/60">
                      {settings.trustedCarriersLabel}
                    </p>
                  </>
                ) : item.text ? (
                  <p className="text-xs leading-snug text-white/70">{item.text}</p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Service strip (directly under the hero) ─────────────────────────────────
function ServiceStrip({ services }) {
  const items = (services || []).slice(0, 4);
  if (items.length === 0) return null;
  return (
    <section className="bg-white pb-10 pt-3">
      <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {items.map((s) => {
          const Icon = iconFor(s.icon);
          return (
            <Link
              key={s.id}
              to="/services"
              className="group flex items-center gap-4 rounded-2xl bg-tile px-5 py-4 transition hover:bg-[#E3EAF9]"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-navy shadow-sm transition group-hover:text-brand-orange">
                <Icon className="h-6 w-6" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[15px] font-extrabold text-navy-deep">
                  {s.name}
                </span>
                <span className="block text-[11px] leading-snug text-slate-500">{s.tagline}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

// ── Services ─────────────────────────────────────────────────────────────────
function Services({ services }) {
  return (
    <section className="bg-mist py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Our Services"
          title="Freight Solutions for Every Cargo"
          text="From urgent air freight to large sea cargo and door-to-door delivery, our team coordinates every shipment with care."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => {
            const Icon = iconFor(s.icon);
            return (
              <Link
                key={s.id}
                to="/services"
                className="group rounded-3xl border border-slate-100 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-brand-orange transition group-hover:bg-brand-orange group-hover:text-white">
                  <Icon className="h-7 w-7" />
                </span>
                <h3 className="mt-5 font-display text-lg font-bold text-navy-deep">{s.name}</h3>
                <p className="mt-1 text-sm font-medium text-brand-orange-dark">{s.tagline}</p>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
                  {s.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-navy transition group-hover:text-brand-orange">
                  Learn more
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ── How it works ─────────────────────────────────────────────────────────────
const STEPS = [
  { icon: ClipboardList, title: 'Submit a Shipment Request', text: 'Complete our online booking form with your pickup and destination details.' },
  { icon: FileText, title: 'Receive a Quotation', text: 'Our team reviews your request and sends you a transparent quotation.' },
  { icon: BadgeCheck, title: 'Confirm Your Shipment', text: 'Review and accept the quotation to confirm your booking.' },
  { icon: CardIcon, title: 'Complete Payment', text: 'Pay securely online through Paystack once your quotation is confirmed.' },
  { icon: Hash, title: 'Receive Your Tracking Number', text: 'Get a unique tracking number for your shipment.' },
  { icon: LineChart, title: 'Monitor Shipment Progress', text: 'Follow every step of your shipment with live status updates.' },
];

function HowItWorks() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How It Works"
          title="Shipping Made Simple in 6 Steps"
          text="A clear, transparent process from booking to delivery — no surprises, no guesswork."
        />
        <div className="relative mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div className="pointer-events-none absolute left-0 right-0 top-10 hidden border-t-2 border-dashed border-slate-200 lg:block" />
          {STEPS.map((step, i) => (
            <div key={step.title} className="relative flex gap-4">
              <div className="relative z-10 flex flex-col items-center">
                <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-navy text-brand-orange shadow-card">
                  <step.icon className="h-9 w-9" />
                </span>
                <span className="mt-3 flex h-7 w-7 items-center justify-center rounded-full bg-brand-orange font-display text-xs font-extrabold text-white">
                  {i + 1}
                </span>
              </div>
              <div className="pt-2">
                <h3 className="font-display text-base font-bold text-navy-deep">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{step.text}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-12 text-center">
          <LinkButton to="/book">
            Start Your Shipment
            <ArrowRight className="h-4 w-4" />
          </LinkButton>
        </div>
      </div>
    </section>
  );
}

// ── Why choose us ────────────────────────────────────────────────────────────
function WhyChooseUs({ settings }) {
  return (
    <section className="relative overflow-hidden bg-navy py-20">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-orange/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-navy-light/40 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          dark
          eyebrow="Why Choose Us"
          title="Logistics You Can Rely On"
          text="We focus on what matters most to our customers: clear communication, secure handling and dependable support at every stage."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {settings.whyChooseUs.map((item, i) => {
            const Icon = iconFor(item.icon, CheckCircle2);
            return (
              <div
                key={i}
                className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur transition hover:border-brand-orange/40 hover:bg-white/10"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-orange text-white">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{item.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ── Tracking CTA ─────────────────────────────────────────────────────────────
function TrackingCTA() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-navy to-navy-deep px-6 py-14 text-center sm:px-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-orange/20 blur-3xl" />
          <div className="relative">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-orange text-white shadow-lift">
              <Radar className="h-8 w-8" />
            </span>
            <h2 className="mx-auto mt-6 max-w-2xl font-display text-3xl font-extrabold text-white sm:text-4xl">
              Already shipped with us? Track your cargo in seconds.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-white/70">
              Enter your tracking number to see your shipment's current status, origin, destination
              and full progress timeline.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <LinkButton to="/track" className="px-7 py-3.5">
                <Search className="h-5 w-5" />
                Track Shipment
              </LinkButton>
              <a
                href={COMPANY.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-2 border-white/40 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white hover:text-navy"
              >
                <MessageCircle className="h-5 w-5" />
                Ask on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── FAQ ──────────────────────────────────────────────────────────────────────
function Faq({ faqs }) {
  const [openId, setOpenId] = useState(faqs[0]?.id);
  if (!faqs.length) return null;
  return (
    <section className="bg-mist py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="FAQ"
          title="Frequently Asked Questions"
          text="Everything you need to know about booking and tracking with OBA International Ltd."
        />
        <div className="mt-12 space-y-4">
          {faqs.map((faq) => {
            const open = openId === faq.id;
            return (
              <div
                key={faq.id}
                className={classNames(
                  'overflow-hidden rounded-2xl border bg-white shadow-card transition',
                  open ? 'border-brand-orange/40' : 'border-slate-100'
                )}
              >
                <button
                  onClick={() => setOpenId(open ? null : faq.id)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-display text-base font-bold text-navy-deep">
                    {faq.question}
                  </span>
                  <span
                    className={classNames(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition',
                      open ? 'rotate-180 bg-brand-orange text-white' : 'bg-mist text-navy'
                    )}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </button>
                {open && (
                  <div className="px-6 pb-6 text-sm leading-relaxed text-slate-600 animate-fade-in">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ── Contact preview ──────────────────────────────────────────────────────────
function ContactPreview() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Get In Touch"
              title="Talk to Our Logistics Team"
              text="Questions about a shipment, a quotation or a new booking? Reach out — we respond promptly during business hours."
            />
            <div className="mt-8 space-y-4">
              <a
                href={`tel:${COMPANY.phoneRaw}`}
                className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-mist p-5 transition hover:shadow-card"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-brand-orange">
                  <Phone className="h-6 w-6" />
                </span>
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Call Us
                  </span>
                  <span className="block font-display text-lg font-bold text-navy-deep">
                    {COMPANY.phoneDisplay}
                  </span>
                </span>
              </a>
              <a
                href={COMPANY.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-mist p-5 transition hover:shadow-card"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white">
                  <MessageCircle className="h-6 w-6" />
                </span>
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    WhatsApp
                  </span>
                  <span className="block font-display text-lg font-bold text-navy-deep">
                    Chat with us instantly
                  </span>
                </span>
              </a>
            </div>
          </div>
          <div className="relative">
            <img
              src="/hero.jpg"
              alt="OBA International logistics operations"
              className="h-80 w-full rounded-[2rem] object-cover object-right shadow-lift sm:h-96"
            />
            <div className="absolute -bottom-6 left-6 right-6 flex items-center justify-between rounded-2xl bg-white p-5 shadow-lift sm:left-10 sm:right-auto sm:gap-10">
              <div>
                <p className="font-display text-2xl font-extrabold text-navy-deep">
                  {COMPANY.tagline.split('.')[0]}.
                </p>
                <p className="text-sm text-slate-500">{COMPANY.tagline.split('.')[1]}.</p>
              </div>
              <LinkButton to="/contact" className="shrink-0 px-5 py-2.5">
                Contact Us
              </LinkButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function Home() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [services, setServices] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getSettings(), listServices(), listFaqs()])
      .then(([s, svcs, f]) => {
        setSettings({ ...DEFAULT_SETTINGS, ...s });
        setServices(svcs);
        setFaqs(f);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-mist">
        <Spinner className="h-8 w-8 text-navy" />
      </div>
    );
  }

  return (
    <>
      <Hero settings={settings} />
      <ServiceStrip services={services} />
      <Services services={services} />
      <HowItWorks />
      <WhyChooseUs settings={settings} />
      <TrackingCTA />
      <Faq faqs={faqs} />
      <ContactPreview />
    </>
  );
}
