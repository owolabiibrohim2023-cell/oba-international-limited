import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, UserPlus, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { isValidEmail, isValidPhone } from '../lib/utils.js';
import { Field, TextInput, Button, Spinner, Notice } from '../components/ui.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function submit(e) {
    e.preventDefault();
    const errs = {};
    if (form.fullName.trim().length < 3) errs.fullName = 'Please enter your full name.';
    if (!isValidEmail(form.email)) errs.email = 'Enter a valid email address.';
    if (!isValidPhone(form.phone)) errs.phone = 'Enter a valid phone number.';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters.';
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match.';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    setError('');
    try {
      await register(form.email.trim(), form.password, form.fullName.trim(), form.phone.trim());
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Unable to create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-mist px-4 py-12">
      <div className="w-full max-w-md animate-fade-up">
        <div className="rounded-3xl bg-white p-8 shadow-lift sm:p-10">
          <div className="text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-brand-orange">
              <UserPlus className="h-7 w-7" />
            </span>
            <h1 className="mt-5 font-display text-2xl font-extrabold text-navy-deep">Create Your Account</h1>
            <p className="mt-1 text-sm text-slate-500">
              Book shipments, receive quotations and track your cargo in one place.
            </p>
          </div>

          {error && (
            <div className="mt-5">
              <Notice tone="error">{error}</Notice>
            </div>
          )}

          <form onSubmit={submit} className="mt-7 space-y-5" noValidate>
            <Field label="Full Name" error={errors.fullName}>
              <div className="relative">
                <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <TextInput className="pl-11" value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Your full name" />
              </div>
            </Field>
            <Field label="Email Address" error={errors.email}>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <TextInput type="email" className="pl-11" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" />
              </div>
            </Field>
            <Field label="Phone Number" error={errors.phone}>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <TextInput type="tel" className="pl-11" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="0803 000 0000" />
              </div>
            </Field>
            <Field label="Password" error={errors.password}>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <TextInput
                  type={showPassword ? 'text' : 'password'}
                  className="pl-11 pr-11"
                  value={form.password}
                  onChange={(e) => set('password', e.target.value)}
                  placeholder="At least 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-navy"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>
            <Field label="Confirm Password" error={errors.confirm}>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <TextInput
                  type={showPassword ? 'text' : 'password'}
                  className="pl-11"
                  value={form.confirm}
                  onChange={(e) => set('confirm', e.target.value)}
                  placeholder="Repeat your password"
                />
              </div>
            </Field>
            <Button type="submit" disabled={loading} className="w-full py-3.5">
              {loading ? <Spinner /> : <UserPlus className="h-4 w-4" />}
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-brand-orange-dark hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
