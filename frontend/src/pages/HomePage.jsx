import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  ShieldCheck,
  Stethoscope,
  Clock,
  ArrowRight,
  HeartPulse,
  Users,
  FileText,
  Sparkles,
} from 'lucide-react';
import api from '../api/axios';
import { formatCurrency, getInitials } from '../utils/format';

const FEATURES = [
  {
    icon: CalendarCheck,
    title: 'Real-Time Slot Booking',
    desc: 'Instant visibility into doctor availability with automatic duplicate time-slot prevention.',
  },
  {
    icon: Stethoscope,
    title: 'Specialist Directory',
    desc: 'Browse experienced physicians by department, specialization, consultation fees, and hours.',
  },
  {
    icon: FileText,
    title: 'Digital Consultations',
    desc: 'Doctors record vitals, diagnoses, notes, and demo prescriptions securely for every visit.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Security',
    desc: 'JWT authentication, bcrypt password hashing, and protected portals for Admin, Doctor, and Patient.',
  },
];

const STEPS = [
  { step: '01', title: 'Create Your Account', desc: 'Register as a patient in seconds with your basic health details.' },
  { step: '02', title: 'Choose a Specialist', desc: 'Filter doctors by department, inspect fees, and pick an open slot.' },
  { step: '03', title: 'Consult & Track Care', desc: 'Receive doctor approval, visit the clinic, and view consultation notes online.' },
];

const HomePage = () => {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    const fetchHighlights = async () => {
      try {
        const [docRes, deptRes] = await Promise.all([
          api.get('/doctors'),
          api.get('/doctors/departments'),
        ]);
        setDoctors(docRes.data.data.slice(0, 3));
        setDepartments(deptRes.data.data);
      } catch {
        // Gracefully show static hero even if API is offline
      }
    };
    fetchHighlights();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-teal-700 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-teal-300/10 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-teal-100 ring-1 ring-white/20">
              <Sparkles className="h-3.5 w-3.5" /> Modern Outpatient Clinic Platform
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Compassionate clinic care,{' '}
              <span className="text-teal-200">simplified online.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-teal-50/90 sm:text-lg">
              MediCare connects patients, doctors, and clinic administrators in one seamless workspace—from smart appointment scheduling to digital consultation records.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/doctors"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-800 shadow-lg transition hover:bg-teal-50"
              >
                Book an Appointment
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Register as Patient
              </Link>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-white/15 pt-6">
              <div>
                <p className="text-2xl font-extrabold">6+</p>
                <p className="text-xs text-teal-100">Specialists</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold">24/7</p>
                <p className="text-xs text-teal-100">Online Booking</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold">100%</p>
                <p className="text-xs text-teal-100">Conflict-Free Slots</p>
              </div>
            </div>
          </div>

          <div className="hidden lg:col-span-5 lg:block">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
              <div className="flex items-center gap-3 border-b border-white/15 pb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-400/20 text-teal-200">
                  <HeartPulse className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-bold">MediCare Portal</p>
                  <p className="text-xs text-teal-100">3 dedicated role dashboards</p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {[
                  { title: 'Patient Portal', desc: 'Browse doctors, book slots, view prescriptions', icon: Users },
                  { title: 'Doctor Workspace', desc: 'Approve visits, add vitals & diagnoses', icon: Stethoscope },
                  { title: 'Admin Console', desc: 'Manage doctors, patients & live clinic stats', icon: ShieldCheck },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-3 rounded-xl bg-white/10 p-3.5">
                      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-teal-200" />
                      <div>
                        <p className="text-sm font-semibold">{item.title}</p>
                        <p className="text-xs text-teal-100/80">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl bg-brand-950/40 px-4 py-3 text-xs text-teal-100">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-teal-300" /> Mon – Sat • 9:00 AM – 5:00 PM
                </span>
                <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 font-semibold text-emerald-200">
                  Open
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Why MediCare</p>
          <h2 className="mt-2 text-3xl font-extrabold text-slate-900">Everything a modern clinic needs</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-500">
            Designed for clarity, speed, and security across every stage of outpatient care.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card p-6 transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Departments */}
      {departments.length > 0 && (
        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Departments</p>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Explore clinical specialties</h2>
              </div>
              <Link to="/doctors" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
                View all doctors →
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {departments.map((dept) => (
                <Link
                  key={dept}
                  to={`/doctors?department=${encodeURIComponent(dept)}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                >
                  {dept}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Doctors */}
      {doctors.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Our Team</p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Meet featured specialists</h2>
            </div>
            <Link to="/doctors" className="btn-secondary">
              Browse Full Directory
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {doctors.map((doc) => (
              <div key={doc._id} className="card flex flex-col p-6 transition hover:shadow-md">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-teal-700 text-lg font-bold text-white">
                    {getInitials(doc.name)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{doc.name}</h3>
                    <p className="text-xs font-semibold text-brand-600">{doc.department}</p>
                    <p className="text-xs text-slate-500">{doc.specialization}</p>
                  </div>
                </div>
                <p className="mt-4 line-clamp-2 text-sm text-slate-600">{doc.bio}</p>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-slate-400">Consultation Fee</p>
                    <p className="text-base font-bold text-slate-900">{formatCurrency(doc.consultationFee)}</p>
                  </div>
                  <Link to={`/doctors/${doc._id}`} className="btn-primary py-2">
                    Book Slot
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-400">Simple Process</p>
            <h2 className="mt-2 text-3xl font-extrabold">Book your visit in 3 easy steps</h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.step} className="rounded-2xl border border-slate-800 bg-slate-800/60 p-6">
                <span className="text-3xl font-extrabold text-teal-400">{s.step}</span>
                <h3 className="mt-3 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-300">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
