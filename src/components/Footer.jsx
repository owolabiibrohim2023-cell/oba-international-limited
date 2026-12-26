import { Link } from 'react-router-dom';
import { Phone, MapPin, Mail, Clock, ArrowRight, MessageCircle } from 'lucide-react';
import Logo from './Logo.jsx';
import { COMPANY } from '../lib/constants.js';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-navy-deep text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Logo variant="light" className="h-12 w-auto" />
            <p className="mt-5 text-sm leading-relaxed text-white/60">
              {COMPANY.tagline} Ship with confidence from Nigeria to the world — fast, secure and
              reliable.
            </p>
            <a
              href={COMPANY.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-[0.18em] text-brand-orange">
              Quick Links
            </h4>
            <ul className="mt-5 space-y-3 text-sm">
              {[
                { to: '/', label: 'Home' },
                { to: '/services', label: 'Our Services' },
                { to: '/track', label: 'Track Shipment' },
                { to: '/book', label: 'Book a Shipment' },
                { to: '/about', label: 'About Us' },
                { to: '/login', label: 'Customer Login' },
              ].map((l) => (
                <li key={l.to + l.label}>
                  <Link
                    to={l.to}
                    className="group inline-flex items-center gap-2 text-white/70 transition hover:text-white"
                  >
                    <ArrowRight className="h-3.5 w-3.5 text-brand-orange opacity-0 transition group-hover:opacity-100" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-[0.18em] text-brand-orange">
              Services
            </h4>
            <ul className="mt-5 space-y-3 text-sm">
              {[
                'Air Freight',
                'Sea Freight',
                'Road Transport',
                'Door-to-Door Service',
                'Express Courier',
              ].map((s) => (
                <li key={s}>
                  <Link to="/services" className="text-white/70 transition hover:text-white">
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-[0.18em] text-brand-orange">
              Contact Us
            </h4>
            <ul className="mt-5 space-y-4 text-sm text-white/70">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                <span>{COMPANY.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-brand-orange" />
                <a href={`tel:${COMPANY.phoneRaw}`} className="transition hover:text-white">
                  {COMPANY.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-brand-orange" />
                <a href={`mailto:${COMPANY.email}`} className="transition hover:text-white">
                  {COMPANY.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-brand-orange" />
                <span>Mon – Fri: 8:00 AM – 5:00 PM</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-white/50 sm:flex-row sm:px-6 lg:px-8">
          <p>© {year} {COMPANY.name}. All rights reserved.</p>
          <p>
            Freight Forwarding Service · Abeokuta, Ogun State, Nigeria
          </p>
        </div>
      </div>
    </footer>
  );
}
