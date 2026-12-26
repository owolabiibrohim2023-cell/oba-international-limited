import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, ArrowRight, ShieldCheck, Radar, Headphones, FileCheck2 } from 'lucide-react';
import { COMPANY } from '../lib/constants.js';
import { SectionHeading, LinkButton } from '../components/ui.jsx';

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Secure & Reliable',
    text: 'Your cargo is handled with care at every stage of the journey, from pickup to final delivery.',
  },
  {
    icon: Radar,
    title: 'Transparent Updates',
    text: 'Clear, step-by-step shipment updates so you always know where your cargo is.',
  },
  {
    icon: Headphones,
    title: 'Dependable Support',
    text: 'A real team you can reach by phone, WhatsApp or email whenever you need assistance.',
  },
  {
    icon: FileCheck2,
    title: 'Clear Quotations',
    text: 'No hidden charges — you review and confirm your quotation before any payment is made.',
  },
];

export default function About() {
  return (
    <div className="bg-mist">
      {/* Header */}
      <section className="relative overflow-hidden bg-navy-deep py-16">
        <img src="/hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-right opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/80 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-orange">About Us</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold text-white sm:text-5xl">
            {COMPANY.name}
          </h1>
          <p className="mt-4 max-w-2xl text-white/70">
            A freight forwarding service based in Abeokuta, Ogun State, Nigeria — connecting
            businesses and individuals to destinations worldwide.
          </p>
        </div>
      </section>

      {/* Intro */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Who We Are"
              title="Your Trusted Partner in Global Logistics"
              text="OBA International Ltd is a freight forwarding company helping customers ship with confidence from Nigeria to the world. We provide convenient online booking, transparent shipment updates and dependable logistics support — so you can focus on your business while we handle your cargo."
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                'Convenient online booking',
                'Transparent shipment tracking',
                'Secure online payments',
                'Dedicated customer support',
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-orange-light text-brand-orange-dark">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-semibold text-navy-deep">{item}</span>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <LinkButton to="/book">
                Book a Shipment
                <ArrowRight className="h-4 w-4" />
              </LinkButton>
            </div>
          </div>
          <div className="relative">
            <img
              src="/hero.jpg"
              alt="Container ship, cargo aircraft and freight truck"
              className="h-96 w-full rounded-[2rem] object-cover object-right shadow-lift"
            />
            <div className="absolute -bottom-6 left-6 rounded-2xl bg-white px-6 py-4 shadow-lift">
              <p className="font-display text-lg font-extrabold italic text-navy-deep">
                “{COMPANY.tagline}”
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Approach"
            title="What You Can Expect From Us"
            text="We keep our promises simple and clear — and we work hard to keep them."
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div key={v.title} className="rounded-3xl border border-slate-100 bg-mist p-6 transition hover:shadow-card">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-brand-orange">
                  <v.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-navy-deep">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visit us */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="rounded-3xl bg-navy p-8 sm:p-10">
            <h2 className="font-display text-2xl font-extrabold text-white">Visit Our Office</h2>
            <ul className="mt-6 space-y-5 text-white/80">
              <li className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-brand-orange" />
                <span>{COMPANY.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-brand-orange" />
                <a href={`tel:${COMPANY.phoneRaw}`} className="transition hover:text-white">
                  {COMPANY.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-brand-orange" />
                <a href={`mailto:${COMPANY.email}`} className="transition hover:text-white">
                  {COMPANY.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="h-5 w-5 shrink-0 text-brand-orange" />
                <span>Monday – Friday: 8:00 AM – 5:00 PM</span>
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/contact" className="rounded-full bg-brand-orange px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-orange-dark">
                Contact Us
              </Link>
              <Link to="/services" className="rounded-full border-2 border-white/40 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white hover:text-navy">
                Our Services
              </Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl shadow-card">
            <iframe
              title="OBA International Ltd location"
              src={`https://www.google.com/maps?q=${encodeURIComponent(COMPANY.mapsQuery)}&output=embed`}
              className="h-full min-h-[320px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
