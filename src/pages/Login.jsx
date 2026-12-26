import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { isValidEmail } from '../lib/utils.js';
import { Field, TextInput, Button, Spinner, Notice } from '../components/ui.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const errs = {};
    if (!isValidEmail(form.email)) errs.email = 'Enter a valid email address.';
    if (!form.password) errs.password = 'Enter your password.';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    setError('');
    try {
      const user = await login(form.email.trim(), form.password);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.message || 'Unable to log in. Please check your details and try again.');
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
              <LogIn className="h-7 w-7" />
            </span>
            <h1 className="mt-5 font-display text-2xl font-extrabold text-navy-deep">Welcome Back</h1>
            <p className="mt-1 text-sm text-slate-500">Log in to manage your bookings and shipments.</p>
          </div>

          {error && (
            <div className="mt-5">
              <Notice tone="error">{error}</Notice>
            </div>
          )}

          <form onSubmit={submit} className="mt-7 space-y-5" noValidate>
            <Field label="Email Address" error={errors.email}>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <TextInput
                  type="email"
                  className="pl-11"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                />
              </div>
            </Field>
            <Field label="Password" error={errors.password}>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <TextInput
                  type={showPassword ? 'text' : 'password'}
                  className="pl-11 pr-11"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Your password"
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
            <Button type="submit" disabled={loading} className="w-full py-3.5">
              {loading ? <Spinner /> : <LogIn className="h-4 w-4" />}
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-brand-orange-dark hover:underline">
              Create one
            </Link>
          </p>
          <p className="mt-3 text-center text-sm text-slate-500">
            <Link to="/track" className="font-semibold text-navy hover:underline">
              Track a shipment without logging in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
