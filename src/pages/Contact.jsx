import { useState } from 'react';
import { Phone, MapPin, Mail, Clock, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import { sendContactMessage } from '../lib/store.js';
import { COMPANY } from '../lib/constants.js';
import { isValidEmail, isValidPhone } from '../lib/utils.js';
import { Field, TextInput, TextArea, Button, Spinner, Notice } from '../components/ui.jsx';

const EMPTY = { name: '', email: '', phone: '', subject: '', message: '' };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Please enter your name.';
    if (!isValidEmail(form.email)) errs.email = 'Please enter a valid email address.';
    if (form.phone && !isValidPhone(form.phone)) errs.phone = 'Please enter a valid phone number.';
    if (!form.subject.trim()) errs.subject = 'Please enter a subject.';
    if (form.message.trim().length < 10) errs.message = 'Please write a message (at least 10 characters).';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSending(true);
    setError('');
    try {
      await sendContactMessage(form);
      setSent(true);
      setForm(EMPTY);
    } catch {
      setError('Something went wrong sending your message. Please try again or reach us on WhatsApp.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="bg-mist">
      {/* Header */}
      <section className="relative overflow-hidden bg-navy-deep py-16">
        <img src="/hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-right opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/80 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-orange">Contact Us</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold text-white sm:text-5xl">
            We'd Love to Hear From You
          </h1>
          <p className="mt-4 max-w-2xl text-white/70">
            Questions about a shipment, a quotation or a new booking? Send us a message or reach
            us directly.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-5">
          {/* Info cards */}
          <div className="space-y-4 lg:col-span-2">
            <ContactCard
              icon={Phone}
              title="Call Us"
              value={COMPANY.phoneDisplay}
              href={`tel:${COMPANY.phoneRaw}`}
              accent="bg-navy text-brand-orange"
            />
            <ContactCard
              icon={MessageCircle}
              title="WhatsApp"
              value="Chat with us instantly"
              href={COMPANY.whatsapp}
              accent="bg-emerald-500 text-white"
            />
            <ContactCard
              icon={Mail}
              title="Email"
              value={COMPANY.email}
              href={`mailto:${COMPANY.email}`}
              accent="bg-brand-orange text-white"
            />
            <div className="rounded-3xl bg-white p-6 shadow-card">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mist text-navy">
                  <MapPin className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Office Address</p>
                  <p className="mt-1 text-sm font-semibold leading-relaxed text-navy-deep">{COMPANY.address}</p>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-4 border-t border-slate-100 pt-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mist text-navy">
                  <Clock className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Business Hours</p>
                  <p className="mt-1 text-sm font-semibold text-navy-deep">Monday – Friday: 8:00 AM – 5:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="rounded-3xl bg-white p-6 shadow-card sm:p-8 lg:col-span-3">
            {sent ? (
              <div className="flex h-full flex-col items-center justify-center py-16 text-center animate-fade-up">
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-10 w-10" />
                </span>
                <h2 className="mt-6 font-display text-2xl font-extrabold text-navy-deep">
                  Message Sent Successfully
                </h2>
                <p className="mt-2 max-w-sm text-sm text-slate-600">
                  Thank you for reaching out. Our team will get back to you shortly during business
                  hours.
                </p>
                <Button variant="outline-navy" className="mt-6" onClick={() => setSent(false)}>
                  Send Another Message
                </Button>
              </div>
            ) : (
              <>
                <h2 className="font-display text-2xl font-extrabold text-navy-deep">Send a Message</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Fill in the form below and we'll respond as soon as we can.
                </p>
                {error && (
                  <div className="mt-4">
                    <Notice tone="error">{error}</Notice>
                  </div>
                )}
                <form onSubmit={submit} className="mt-6 grid gap-5 sm:grid-cols-2" noValidate>
                  <Field label="Full Name *" error={errors.name}>
                    <TextInput value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Your full name" />
                  </Field>
                  <Field label="Email Address *" error={errors.email}>
                    <TextInput type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" />
                  </Field>
                  <Field label="Phone Number" error={errors.phone}>
                    <TextInput type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="0803 000 0000" />
                  </Field>
                  <Field label="Subject *" error={errors.subject}>
                    <TextInput value={form.subject} onChange={(e) => set('subject', e.target.value)} placeholder="How can we help?" />
                  </Field>
                  <Field label="Message *" error={errors.message} className="sm:col-span-2">
                    <TextArea value={form.message} onChange={(e) => set('message', e.target.value)} placeholder="Write your message here..." />
                  </Field>
                  <div className="sm:col-span-2">
                    <Button type="submit" disabled={sending} className="w-full sm:w-auto">
                      {sending ? <Spinner /> : <Send className="h-4 w-4" />}
                      {sending ? 'Sending...' : 'Send Message'}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>

        {/* Map */}
        <div className="mt-10 overflow-hidden rounded-3xl shadow-card">
          <iframe
            title="OBA International Ltd location"
            src={`https://www.google.com/maps?q=${encodeURIComponent(COMPANY.mapsQuery)}&output=embed`}
            className="h-[380px] w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  );
}

function ContactCard({ icon: Icon, title, value, href, accent }) {
  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel="noreferrer"
      className="flex items-center gap-4 rounded-3xl bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
    >
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${accent}`}>
        <Icon className="h-6 w-6" />
      </span>
      <span>
        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</span>
        <span className="block font-display text-lg font-bold text-navy-deep">{value}</span>
      </span>
    </a>
  );
}
