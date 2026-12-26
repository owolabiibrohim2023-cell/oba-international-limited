import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Globe,
  Phone,
  Menu,
  X,
  ChevronDown,
  Package,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { COMPANY } from '../lib/constants.js';
import { classNames } from '../lib/utils.js';
import BrandMark from './Logo.jsx';

export function Logo({ dark = false, className = 'h-12 w-auto' }) {
  return (
    <Link to="/" className="flex shrink-0 items-center" aria-label="OBA International Ltd — home">
      <BrandMark variant={dark ? 'light' : 'default'} className={className} />
    </Link>
  );
}

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/services', label: 'Services' },
  { to: '/track', label: 'Track Shipment' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    setOpen(false);
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 shadow-[0_4px_24px_-12px_rgba(4,26,56,0.15)] backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) =>
            link.label === 'Services' ? (
              <div
                key={link.to}
                className="relative"
                onMouseEnter={() => setServicesOpen(true)}
                onMouseLeave={() => setServicesOpen(false)}
              >
                <NavLink
                  to={link.to}
                  className={({ isActive }) =>
                    classNames(
                      'flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold transition',
                      isActive ? 'bg-navy text-white' : 'text-navy-deep hover:bg-mist'
                    )
                  }
                >
                  Services
                  <ChevronDown className="h-4 w-4" />
                </NavLink>
                {servicesOpen && (
                  <div className="absolute left-0 top-full w-64 pt-2 animate-fade-in">
                    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-2 shadow-lift">
                      {[
                        { to: '/services', label: 'Air Freight', desc: 'Fast delivery for urgent shipments' },
                        { to: '/services', label: 'Sea Freight', desc: 'Cost-effective for large cargo' },
                        { to: '/services', label: 'Road Transport', desc: 'Safe and timely delivery' },
                        { to: '/services', label: 'Door-to-Door Service', desc: 'From pickup to delivery' },
                      ].map((item) => (
                        <Link
                          key={item.label}
                          to={item.to}
                          className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-mist"
                        >
                          <Package className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                          <span>
                            <span className="block text-sm font-semibold text-navy-deep">
                              {item.label}
                            </span>
                            <span className="block text-xs text-slate-500">{item.desc}</span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  classNames(
                    'rounded-full px-4 py-2 text-sm font-semibold transition',
                    isActive ? 'bg-navy text-white' : 'text-navy-deep hover:bg-mist'
                  )
                }
              >
                {link.label}
              </NavLink>
            )
          )}
        </nav>

        {/* Right side */}
        <div className="hidden items-center gap-4 lg:flex">
          <a
            href={`tel:${COMPANY.phoneRaw}`}
            className="flex items-center gap-2 text-sm font-bold text-navy-deep transition hover:text-brand-orange"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mist">
              <Phone className="h-4 w-4" />
            </span>
            {COMPANY.phoneDisplay}
          </a>
          <span className="h-8 w-px bg-slate-200" />
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="flex items-center gap-2 rounded-full border-2 border-navy px-4 py-2 text-sm font-semibold text-navy transition hover:bg-navy hover:text-white"
              >
                {isAdmin ? <ShieldCheck className="h-4 w-4" /> : <LayoutDashboard className="h-4 w-4" />}
                {isAdmin ? 'Admin' : 'Dashboard'}
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-slate-500 transition hover:text-red-600"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="flex items-center gap-1.5 text-sm font-semibold text-navy-deep transition hover:text-brand-orange"
              >
                <User className="h-4 w-4" />
                Login
              </Link>
              <Link
                to="/book"
                className="rounded-full bg-brand-orange px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-orange/30 transition hover:bg-brand-orange-dark"
              >
                Book a Shipment
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="rounded-xl p-2 text-navy lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-slate-100 bg-white px-4 pb-6 pt-3 animate-fade-in lg:hidden">
          <nav className="flex flex-col gap-1">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  classNames(
                    'rounded-xl px-4 py-3 text-base font-semibold transition',
                    isActive ? 'bg-navy text-white' : 'text-navy-deep hover:bg-mist'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4">
            <a
              href={`tel:${COMPANY.phoneRaw}`}
              className="flex items-center gap-2 rounded-xl bg-mist px-4 py-3 text-sm font-bold text-navy-deep"
            >
              <Phone className="h-4 w-4" /> {COMPANY.phoneDisplay}
            </a>
            {user ? (
              <>
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  onClick={() => setOpen(false)}
                  className="rounded-xl border-2 border-navy px-4 py-3 text-center text-sm font-bold text-navy"
                >
                  {isAdmin ? 'Admin Dashboard' : 'My Dashboard'}
                </Link>
                <button
                  onClick={handleLogout}
                  className="rounded-xl px-4 py-3 text-sm font-bold text-red-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-xl border-2 border-navy px-4 py-3 text-center text-sm font-bold text-navy"
                >
                  Login
                </Link>
                <Link
                  to="/book"
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-brand-orange px-4 py-3 text-center text-sm font-bold text-white shadow-lg shadow-brand-orange/30"
                >
                  Book a Shipment
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
