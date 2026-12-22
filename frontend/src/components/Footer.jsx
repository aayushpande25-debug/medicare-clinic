import { HeartPulse, ShieldCheck, Clock, PhoneCall } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="mt-auto border-t border-slate-200 bg-white">
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <HeartPulse className="h-4 w-4" />
            </div>
            <span className="text-lg font-extrabold text-slate-900">
              Medi<span className="text-brand-600">Care</span>
            </span>
          </div>
          <p className="mt-3 max-w-md text-sm text-slate-500">
            A modern mini clinic management system streamlining appointment scheduling, doctor consultations, and patient care records in one secure platform.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-900">Quick Links</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li>
              <Link to="/" className="hover:text-brand-600">Home</Link>
            </li>
            <li>
              <Link to="/doctors" className="hover:text-brand-600">Find Doctors</Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-brand-600">Patient Registration</Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-brand-600">Portal Sign In</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-900">Clinic Hours</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-brand-600" /> Mon – Sat: 9 AM – 5 PM
            </li>
            <li className="flex items-center gap-2">
              <PhoneCall className="h-4 w-4 text-brand-600" /> +91 80 4000 1234
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand-600" /> Demo Healthcare App
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
        <p>© {new Date().getFullYear()} MediCare Mini Clinic Management System. Built for educational demonstration.</p>
        <p>Prescriptions shown in this app are demo data only.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
