import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { HeartPulse, LogIn, ShieldCheck, Stethoscope, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getDashboardPath } from '../utils/format';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@medicare.com', icon: ShieldCheck },
  { label: 'Doctor', email: 'ananya.sharma@medicare.com', icon: Stethoscope },
  { label: 'Patient', email: 'rohan.verma@example.com', icon: User },
];

const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(form.email, form.password);
      showToast(`Welcome back, ${user.name}!`);
      const redirectTo = location.state?.from?.pathname || getDashboardPath(user.role);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email) => {
    setForm({ email, password: 'Password@123' });
    setError('');
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-5xl items-center justify-center px-4 py-12">
      <div className="grid w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl md:grid-cols-2">
        {/* Left panel */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-brand-800 to-teal-600 p-10 text-white md:flex">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                <HeartPulse className="h-5 w-5" />
              </div>
              <span className="text-xl font-extrabold">MediCare</span>
            </div>
            <h2 className="mt-8 text-3xl font-extrabold leading-tight">
              Your clinic portal, all in one place.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-teal-100">
              Sign in as a Patient to book appointments, as a Doctor to manage consultations, or as an Admin to oversee clinic operations.
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs">
            <p className="font-semibold text-teal-100">Quick Evaluation Tip</p>
            <p className="mt-1 text-teal-50/90">
              After running <code className="rounded bg-black/20 px-1">npm run seed</code>, use the demo credential buttons on the right. All seeded accounts use password{' '}
              <code className="rounded bg-black/20 px-1">Password@123</code>.
            </p>
          </div>
        </div>

        {/* Right form */}
        <div className="p-8 sm:p-10">
          <h1 className="text-2xl font-extrabold text-slate-900">Sign in to MediCare</h1>
          <p className="mt-1 text-sm text-slate-500">Enter your email and password to continue.</p>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="label">Email Address</label>
              <input
                id="email"
                type="email"
                required
                className="input-field"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="password" className="label">Password</label>
              <input
                id="password"
                type="password"
                required
                className="input-field"
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Demo Credentials (Seeded)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                return (
                  <button
                    key={acc.label}
                    type="button"
                    onClick={() => fillDemo(acc.email)}
                    className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                  >
                    <Icon className="h-4 w-4" />
                    {acc.label}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-500">
            New patient?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
