import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  MapPin,
  CalendarDays,
  FileUp,
  CheckCircle2,
  ArrowRight,
  Trash2,
  ClipboardList,
} from 'lucide-react';
import { createBooking, uploadDocument, createNotification } from '../lib/store.js';
import { SHIPMENT_TYPES } from '../lib/constants.js';
import { genReference, isValidEmail, isValidPhone } from '../lib/utils.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Field, TextInput, TextArea, Select, Button, Spinner, Notice } from '../components/ui.jsx';

const EMPTY = {
  fullName: '',
  email: '',
  phone: '',
  pickupCountry: '',
  pickupAddress: '',
  destinationCountry: '',
  destinationAddress: '',
  shipmentType: 'Air Freight',
  packageDescription: '',
  weightKg: '',
  dimensions: '',
  numberOfPackages: '1',
  preferredPickupDate: '',
  additionalInstructions: '',
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export default function Book() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    ...EMPTY,
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [errors, setErrors] = useState({});
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  // The auth session is restored asynchronously, so prefill contact details as
  // soon as the signed-in user is available (without overwriting typed values).
  useEffect(() => {
    if (!user) return;
    setForm((f) => ({
      ...f,
      fullName: f.fullName || user.fullName || '',
      email: f.email || user.email || '',
      phone: f.phone || user.phone || '',
    }));
  }, [user]);

  function handleFiles(e) {
    setFileError('');
    const picked = Array.from(e.target.files || []);
    const valid = [];
    for (const f of picked) {
      if (!ALLOWED_TYPES.includes(f.type)) {
        setFileError(`"${f.name}" is not an accepted file type. Use PDF, image or Word documents.`);
        continue;
      }
      if (f.size > MAX_FILE_SIZE) {
        setFileError(`"${f.name}" exceeds the 10 MB size limit.`);
        continue;
      }
      valid.push(f);
    }
    setFiles((prev) => [...prev, ...valid].slice(0, 5));
    e.target.value = '';
  }

  function validate() {
    const errs = {};
    if (form.fullName.trim().length < 3) errs.fullName = 'Please enter your full name.';
    if (!isValidEmail(form.email)) errs.email = 'Enter a valid email address.';
    if (!isValidPhone(form.phone)) errs.phone = 'Enter a valid phone number.';
    if (!form.pickupCountry.trim()) errs.pickupCountry = 'Required.';
    if (!form.pickupAddress.trim()) errs.pickupAddress = 'Required.';
    if (!form.destinationCountry.trim()) errs.destinationCountry = 'Required.';
    if (!form.destinationAddress.trim()) errs.destinationAddress = 'Required.';
    if (!form.packageDescription.trim()) errs.packageDescription = 'Please describe your package.';
    const w = Number(form.weightKg);
    if (!w || w <= 0) errs.weightKg = 'Enter a valid weight.';
    const n = Number(form.numberOfPackages);
    if (!n || n < 1) errs.numberOfPackages = 'At least 1 package.';
    if (!form.preferredPickupDate) errs.preferredPickupDate = 'Please choose a pickup date.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setError('');
    try {
      const documents = [];
      for (const f of files) {
        documents.push(await uploadDocument(f, user?.id || 'guest'));
      }
      const reference = genReference('OBA-BKG');
      const booking = await createBooking({
        reference,
        userId: user?.id || null,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        pickupCountry: form.pickupCountry.trim(),
        pickupAddress: form.pickupAddress.trim(),
        destinationCountry: form.destinationCountry.trim(),
        destinationAddress: form.destinationAddress.trim(),
        shipmentType: form.shipmentType,
        packageDescription: form.packageDescription.trim(),
        weightKg: Number(form.weightKg),
        dimensions: form.dimensions.trim(),
        numberOfPackages: Number(form.numberOfPackages),
        preferredPickupDate: form.preferredPickupDate,
        additionalInstructions: form.additionalInstructions.trim(),
        documents,
        status: 'Pending Review',
        trackingNumber: null,
      });
      if (user?.id) {
        await createNotification({
          userId: user.id,
          title: 'Booking received',
          message: `Your shipment request ${reference} has been received and is pending review.`,
          type: 'booking',
        }).catch(() => {});
      }
      setResult({ reference: booking.reference || reference });
    } catch {
      setError('Something went wrong submitting your booking. Please try again or contact us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-mist px-4 py-12">
        <div className="w-full max-w-lg animate-fade-up">
          <div className="rounded-3xl bg-white p-8 text-center shadow-lift sm:p-10">
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-10 w-10" />
            </span>
            <h1 className="mt-6 font-display text-2xl font-extrabold text-navy-deep">
              Booking Submitted Successfully
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Thank you! Our team will review your request and send you a quotation shortly.
            </p>
            <div className="mt-6 rounded-2xl bg-mist p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Your Booking Reference
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold tracking-wide text-navy">
                {result.reference}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Please keep this reference for your records. A confirmation has been prepared for
                your email.
              </p>
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                to="/track"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white transition hover:bg-navy-light"
              >
                Track Shipment
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={user ? '/dashboard' : '/register'}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-navy px-6 py-3 text-sm font-semibold text-navy transition hover:bg-navy hover:text-white"
              >
                {user ? 'View My Bookings' : 'Create an Account'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-mist">
      {/* Header */}
      <section className="relative overflow-hidden bg-navy-deep py-16">
        <img src="/hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-right opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/80 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-orange">Book a Shipment</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold text-white sm:text-5xl">
            Request a Shipment Quotation
          </h1>
          <p className="mt-4 max-w-2xl text-white/70">
            Complete the form below. Our team will review your request and send you a transparent
            quotation — you only pay after confirming it.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        <form onSubmit={submit} className="space-y-6" noValidate>
          {/* Contact details */}
          <FormSection icon={ClipboardList} title="Your Contact Details">
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Full Name *" error={errors.fullName}>
                <TextInput value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Your full name" />
              </Field>
              <Field label="Email Address *" error={errors.email}>
                <TextInput type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" />
              </Field>
              <Field label="Phone Number *" error={errors.phone}>
                <TextInput type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="0803 000 0000" />
              </Field>
            </div>
          </FormSection>

          {/* Route */}
          <FormSection icon={MapPin} title="Pickup & Destination">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Pickup Country *" error={errors.pickupCountry}>
                <TextInput value={form.pickupCountry} onChange={(e) => set('pickupCountry', e.target.value)} placeholder="e.g. Nigeria" />
              </Field>
              <Field label="Destination Country *" error={errors.destinationCountry}>
                <TextInput value={form.destinationCountry} onChange={(e) => set('destinationCountry', e.target.value)} placeholder="e.g. United Kingdom" />
              </Field>
              <Field label="Pickup Address *" error={errors.pickupAddress}>
                <TextArea value={form.pickupAddress} onChange={(e) => set('pickupAddress', e.target.value)} placeholder="Full pickup address" className="min-h-[80px]" />
              </Field>
              <Field label="Destination Address *" error={errors.destinationAddress}>
                <TextArea value={form.destinationAddress} onChange={(e) => set('destinationAddress', e.target.value)} placeholder="Full destination address" className="min-h-[80px]" />
              </Field>
            </div>
          </FormSection>

          {/* Package */}
          <FormSection icon={Package} title="Package Details">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Shipment Type *" error={errors.shipmentType}>
                <Select value={form.shipmentType} onChange={(e) => set('shipmentType', e.target.value)}>
                  {SHIPMENT_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Preferred Pickup Date *" error={errors.preferredPickupDate}>
                <TextInput type="date" value={form.preferredPickupDate} onChange={(e) => set('preferredPickupDate', e.target.value)} />
              </Field>
              <Field label="Package Description *" error={errors.packageDescription} className="sm:col-span-2">
                <TextArea value={form.packageDescription} onChange={(e) => set('packageDescription', e.target.value)} placeholder="Describe the contents of your shipment..." />
              </Field>
              <Field label="Total Weight (kg) *" error={errors.weightKg}>
                <TextInput type="number" min="0.1" step="0.1" value={form.weightKg} onChange={(e) => set('weightKg', e.target.value)} placeholder="e.g. 25" />
              </Field>
              <Field label="Number of Packages *" error={errors.numberOfPackages}>
                <TextInput type="number" min="1" step="1" value={form.numberOfPackages} onChange={(e) => set('numberOfPackages', e.target.value)} placeholder="1" />
              </Field>
              <Field label="Dimensions (optional)">
                <TextInput value={form.dimensions} onChange={(e) => set('dimensions', e.target.value)} placeholder="e.g. 60 x 40 x 40 cm" />
              </Field>
              <Field label="Additional Instructions">
                <TextInput value={form.additionalInstructions} onChange={(e) => set('additionalInstructions', e.target.value)} placeholder="Anything we should know?" />
              </Field>
            </div>
          </FormSection>

          {/* Documents */}
          <FormSection icon={FileUp} title="Supporting Documents (optional)">
            <p className="mb-4 text-sm text-slate-500">
              Attach any supporting documents (PDF, image or Word, max 10 MB each, up to 5 files).
            </p>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-mist/50 px-6 py-8 text-center transition hover:border-navy hover:bg-mist">
              <FileUp className="h-8 w-8 text-navy" />
              <span className="mt-2 text-sm font-semibold text-navy-deep">Click to upload documents</span>
              <span className="text-xs text-slate-400">PDF, JPG, PNG or DOC — max 10 MB each</span>
              <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx" className="hidden" onChange={handleFiles} />
            </label>
            {fileError && <p className="mt-2 text-xs font-medium text-red-600">{fileError}</p>}
            {files.length > 0 && (
              <ul className="mt-4 space-y-2">
                {files.map((f, i) => (
                  <li key={i} className="flex items-center justify-between rounded-xl bg-mist px-4 py-2.5 text-sm">
                    <span className="truncate font-medium text-navy-deep">{f.name}</span>
                    <button
                      type="button"
                      onClick={() => setFiles(files.filter((_, idx) => idx !== i))}
                      className="ml-3 text-red-500 transition hover:text-red-700"
                      aria-label={`Remove ${f.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </FormSection>

          <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
            <strong>How it works:</strong> Submit this request → we review it and send a quotation →
            you confirm and pay securely → you receive a tracking number to monitor your shipment.
          </div>

          <Button type="submit" disabled={submitting} className="w-full py-4 text-base">
            {submitting ? <Spinner /> : <CalendarDays className="h-5 w-5" />}
            {submitting ? 'Submitting...' : 'Submit Shipment Request'}
          </Button>
        </form>
      </section>
    </div>
  );
}

function FormSection({ icon: Icon, title, children }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-card sm:p-8">
      <h2 className="mb-6 flex items-center gap-3 font-display text-lg font-bold text-navy-deep">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-brand-orange">
          <Icon className="h-5 w-5" />
        </span>
        {title}
      </h2>
      {children}
    </div>
  );
}
