import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const RegisterPage = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
    address: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const { confirmPassword, ...payload } = form;
      await register(payload);
      showToast('Account created! Welcome to MediCare.');
      navigate('/patient/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="card p-8 sm:p-10">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Patient Portal</p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">Create your patient account</h1>
          <p className="mt-1 text-sm text-slate-500">
            Register once to browse doctors, book appointments, and access consultation summaries.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Full Name *</label>
              <input
                name="name"
                required
                className="input-field"
                placeholder="e.g. Rohan Verma"
                value={form.name}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="label">Email Address *</label>
              <input
                name="email"
                type="email"
                required
                className="input-field"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Password *</label>
              <input
                name="password"
                type="password"
                required
                minLength={6}
                className="input-field"
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="label">Confirm Password *</label>
              <input
                name="confirmPassword"
                type="password"
                required
                className="input-field"
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Phone Number</label>
              <input
                name="phone"
                className="input-field"
                placeholder="+91 98200 00000"
                value={form.phone}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="label">Date of Birth</label>
              <input
                name="dateOfBirth"
                type="date"
                className="input-field"
                value={form.dateOfBirth}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="label">Gender</label>
              <select name="gender" className="input-field" value={form.gender} onChange={handleChange}>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Blood Group</label>
              <select name="bloodGroup" className="input-field" value={form.bloodGroup} onChange={handleChange}>
                <option value="">Select</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Address</label>
              <input
                name="address"
                className="input-field"
                placeholder="Street, City, State"
                value={form.address}
                onChange={handleChange}
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full py-3">
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Creating Account...' : 'Register Patient Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
