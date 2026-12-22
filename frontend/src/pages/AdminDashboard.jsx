import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Stethoscope,
  Calendar,
  Clock,
  CheckCircle2,
  ArrowRight,
  Building2,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

const AdminDashboard = () => {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setData(res.data.data);
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to load dashboard.', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [showToast]);

  if (loading) return <LoadingSpinner label="Loading clinic analytics..." />;
  if (!data) return null;

  const { stats, departmentBreakdown, recentAppointments } = data;

  const cards = [
    { label: 'Total Patients', value: stats.totalPatients, icon: Users, accent: 'bg-sky-50 text-sky-600' },
    { label: 'Total Doctors', value: stats.totalDoctors, sub: `${stats.activeDoctors} active`, icon: Stethoscope, accent: 'bg-brand-50 text-brand-600' },
    { label: 'Total Appointments', value: stats.totalAppointments, icon: Calendar, accent: 'bg-indigo-50 text-indigo-600' },
    { label: 'Pending Appointments', value: stats.pendingAppointments, icon: Clock, accent: 'bg-amber-50 text-amber-600' },
    { label: 'Completed Visits', value: stats.completedAppointments, icon: CheckCircle2, accent: 'bg-emerald-50 text-emerald-600' },
  ];

  const maxDeptCount = Math.max(1, ...departmentBreakdown.map((d) => d.count));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Admin Console</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Clinic Overview</h1>
          <p className="mt-1 text-sm text-slate-500">Real-time metrics across doctors, patients, and appointments.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/doctors" className="btn-primary">
            Manage Doctors
          </Link>
          <Link to="/admin/appointments" className="btn-secondary">
            All Appointments
          </Link>
        </div>
      </div>

      {/* KPI cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="card p-5">
              <div className="flex items-center justify-between">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${c.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-4 text-3xl font-extrabold text-slate-900">{c.value}</p>
              <p className="mt-1 text-xs font-semibold text-slate-500">{c.label}</p>
              {c.sub && <p className="text-[11px] text-brand-600">{c.sub}</p>}
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Recent appointments */}
        <div className="card overflow-hidden lg:col-span-8">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="text-lg font-bold text-slate-900">Recent Appointments</h2>
            <Link to="/admin/appointments" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Patient</th>
                  <th className="px-5 py-3">Doctor</th>
                  <th className="px-5 py-3">Schedule</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-slate-400">
                      No appointments recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentAppointments.map((a) => (
                    <tr key={a._id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{a.patientId?.name || '—'}</p>
                        <p className="text-xs text-slate-400">{a.reason}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-800">{a.doctorId?.name || '—'}</p>
                        <p className="text-xs text-brand-600">{a.doctorId?.department}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        <p className="font-medium">{a.appointmentDate}</p>
                        <p className="text-slate-400">{a.appointmentTime}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={a.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Departments & status breakdown */}
        <div className="space-y-6 lg:col-span-4">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Building2 className="h-4 w-4 text-brand-600" /> Active Doctors by Department
            </h2>
            <div className="mt-4 space-y-3">
              {departmentBreakdown.map((d) => (
                <div key={d.department}>
                  <div className="mb-1 flex justify-between text-xs font-medium">
                    <span className="text-slate-700">{d.department}</span>
                    <span className="font-bold text-slate-900">{d.count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-brand-600"
                      style={{ width: `${(d.count / maxDeptCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-base font-bold text-slate-900">Appointment Breakdown</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Approved', value: stats.approvedAppointments, color: 'text-sky-600' },
                { label: 'Pending', value: stats.pendingAppointments, color: 'text-amber-600' },
                { label: 'Completed', value: stats.completedAppointments, color: 'text-emerald-600' },
                { label: 'Cancelled', value: stats.cancelledAppointments, color: 'text-slate-500' },
                { label: 'Rejected', value: stats.rejectedAppointments, color: 'text-rose-600' },
                { label: 'Consultations Filed', value: stats.totalConsultations, color: 'text-brand-700' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                  <dt className="text-slate-600">{item.label}</dt>
                  <dd className={`font-bold ${item.color}`}>{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
