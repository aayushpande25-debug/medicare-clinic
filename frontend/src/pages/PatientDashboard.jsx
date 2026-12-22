import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Plus, FileText, XCircle, Stethoscope } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import ConsultationModal from '../components/ConsultationModal';
import { formatCurrency } from '../utils/format';

const PatientDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [activeConsultation, setActiveConsultation] = useState(null);
  const [consultOpen, setConsultOpen] = useState(false);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/appointments');
      setAppointments(data.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load appointments.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    setCancellingId(id);
    try {
      await api.patch(`/appointments/${id}/status`, {
        status: 'cancelled',
        statusNote: 'Cancelled by patient',
      });
      showToast('Appointment cancelled successfully.');
      loadAppointments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel appointment.', 'error');
    } finally {
      setCancellingId(null);
    }
  };

  const viewConsultation = async (appointmentId) => {
    try {
      const { data } = await api.get(`/consultations/appointment/${appointmentId}`);
      setActiveConsultation(data.data);
      setConsultOpen(true);
    } catch (err) {
      showToast(err.response?.data?.message || 'No consultation notes yet.', 'info');
    }
  };

  const counts = {
    total: appointments.length,
    pending: appointments.filter((a) => a.status === 'pending').length,
    approved: appointments.filter((a) => a.status === 'approved').length,
    completed: appointments.filter((a) => a.status === 'completed').length,
  };

  const filtered = filter === 'all' ? appointments : appointments.filter((a) => a.status === filter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Patient Portal</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Hello, {user?.name}</h1>
          <p className="mt-1 text-sm text-slate-500">Track your appointments and view doctor consultation summaries.</p>
        </div>
        <Link to="/doctors" className="btn-primary">
          <Plus className="h-4 w-4" /> Book Appointment
        </Link>
      </div>

      {/* Stat cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Appointments', value: counts.total, color: 'text-slate-900' },
          { label: 'Pending Approval', value: counts.pending, color: 'text-amber-600' },
          { label: 'Approved Upcoming', value: counts.approved, color: 'text-sky-600' },
          { label: 'Completed Visits', value: counts.completed, color: 'text-emerald-600' },
        ].map((stat) => (
          <div key={stat.label} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{stat.label}</p>
            <p className={`mt-2 text-3xl font-extrabold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="mt-8 flex flex-wrap gap-2">
        {['all', 'pending', 'approved', 'completed', 'cancelled', 'rejected'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition ${
              filter === tab
                ? 'bg-brand-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Appointments list */}
      <div className="mt-5">
        {loading ? (
          <LoadingSpinner label="Loading your appointments..." />
        ) : filtered.length === 0 ? (
          <div className="card py-16 text-center">
            <Calendar className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-base font-bold text-slate-800">No appointments found</h3>
            <p className="mt-1 text-sm text-slate-500">
              {filter === 'all' ? 'Ready to schedule your first visit?' : `You have no ${filter} appointments.`}
            </p>
            {filter === 'all' && (
              <Link to="/doctors" className="btn-primary mt-5">
                Browse Doctors
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((appt) => (
              <div key={appt._id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="flex items-center gap-1.5 text-base font-bold text-slate-900">
                      <Stethoscope className="h-4 w-4 text-brand-600" />
                      {appt.doctorId?.name || 'Doctor'}
                    </span>
                    <StatusBadge status={appt.status} />
                  </div>
                  <p className="text-xs font-medium text-brand-600">
                    {appt.doctorId?.department} • {appt.doctorId?.specialization} • {formatCurrency(appt.doctorId?.consultationFee)}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" /> {appt.appointmentDate}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" /> {appt.appointmentTime}
                    </span>
                    <span className="text-slate-500">Reason: {appt.reason}</span>
                  </div>
                  {appt.statusNote && (
                    <p className="text-xs italic text-slate-400">Note: {appt.statusNote}</p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {appt.consultation && (
                    <button
                      onClick={() => viewConsultation(appt._id)}
                      className="btn-primary py-2 text-xs"
                    >
                      <FileText className="h-3.5 w-3.5" /> View Prescription
                    </button>
                  )}
                  {['pending', 'approved'].includes(appt.status) && (
                    <button
                      disabled={cancellingId === appt._id}
                      onClick={() => handleCancel(appt._id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {cancellingId === appt._id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConsultationModal
        isOpen={consultOpen}
        onClose={() => setConsultOpen(false)}
        consultation={activeConsultation}
      />
    </div>
  );
};

export default PatientDashboard;
