import { useEffect, useState } from 'react';
import { Plane, Ship, Truck, Package, Globe, ShieldCheck, Radar, Headphones, FileCheck2, ArrowRight, CheckCircle2 } from 'lucide-react';
import { listServices } from '../lib/store.js';
import { LinkButton, Spinner, EmptyState } from '../components/ui.jsx';

const ICONS = { Plane, Ship, Truck, Package, Globe, ShieldCheck, Radar, Headphones, FileCheck2 };

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listServices()
      .then(setServices)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-mist">
      {/* Page header */}
      <section className="relative overflow-hidden bg-navy-deep py-16">
        <img src="/hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-right opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/80 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-orange">Our Services</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold text-white sm:text-5xl">
            Freight Solutions Built Around You
          </h1>
          <p className="mt-4 max-w-2xl text-white/70">
            Air, sea, road and door-to-door freight — coordinated by our team from booking to
            delivery, with transparent updates at every step.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner className="h-8 w-8 text-navy" />
          </div>
        ) : services.length === 0 ? (
          <EmptyState title="No services available" text="Our services list is being updated. Please check back shortly or contact us directly." />
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            {services.map((s, i) => {
              const Icon = ICONS[s.icon] || Package;
              return (
                <article
                  key={s.id}
                  className="group overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lift"
                >
                  <div className="flex items-start gap-5 p-7">
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-navy text-brand-orange transition group-hover:bg-brand-orange group-hover:text-white">
                      <Icon className="h-8 w-8" />
                    </span>
                    <div>
                      <h2 className="font-display text-2xl font-bold text-navy-deep">{s.name}</h2>
                      <p className="mt-1 text-sm font-semibold text-brand-orange-dark">{s.tagline}</p>
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">{s.description}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-mist/60 px-7 py-4">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      Quotation issued per booking
                    </span>
                    <LinkButton to="/book" className="px-5 py-2.5 text-xs">
                      Book This Service
                      <ArrowRight className="h-3.5 w-3.5" />
                    </LinkButton>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Process strip */}
        <div className="mt-16 rounded-3xl bg-navy p-8 text-center sm:p-12">
          <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            Not sure which service fits your cargo?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-white/70">
            Submit a booking request and our team will recommend the right option and prepare a
            quotation for you.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <LinkButton to="/book">Book a Shipment</LinkButton>
            <LinkButton to="/contact" variant="outline">Talk to Us</LinkButton>
          </div>
        </div>
      </section>
    </div>
  );
}
