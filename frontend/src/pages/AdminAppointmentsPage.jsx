import { useEffect, useState, useCallback } from 'react';
import { Calendar, FileText, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import ConsultationModal from '../components/ConsultationModal';

const AdminAppointmentsPage = () => {
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [consultData, setConsultData] = useState(null);
  const [consultOpen, setConsultOpen] = useState(false);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/appointments', {
        params: filter !== 'all' ? { status: filter } : {},
      });
      setAppointments(data.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load appointments.', 'error');
    } finally {
      setLoading(false);
    }
  }, [filter, showToast]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const changeStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      showToast(`Status updated to ${status}.`);
      loadAppointments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this appointment permanently?')) return;
    try {
      await api.delete(`/appointments/${id}`);
      showToast('Appointment deleted.');
      loadAppointments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const viewConsultation = async (apptId) => {
    try {
      const { data } = await api.get(`/consultations/appointment/${apptId}`);
      setConsultData(data.data);
      setConsultOpen(true);
    } catch (err) {
      showToast(err.response?.data?.message || 'No consultation found.', 'info');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Admin Console</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">All Appointments</h1>
        <p className="mt-1 text-sm text-slate-500">Monitor, update status, or review consultation summaries across the clinic.</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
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

      <div className="mt-6">
        {loading ? (
          <LoadingSpinner label="Loading appointments..." />
        ) : appointments.length === 0 ? (
          <div className="card py-16 text-center">
            <Calendar className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-base font-bold text-slate-800">No appointments match this filter</h3>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Patient</th>
                    <th className="px-5 py-3.5">Doctor</th>
                    <th className="px-5 py-3.5">Date & Time</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Update</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments.map((a) => (
                    <tr key={a._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">{a.patientId?.name || '—'}</p>
                        <p className="text-xs text-slate-400">{a.reason}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">{a.doctorId?.name || '—'}</p>
                        <p className="text-xs text-brand-600">{a.doctorId?.department}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <p className="font-semibold">{a.appointmentDate}</p>
                        <p className="text-slate-400">{a.appointmentTime}</p>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={a.status}
                          onChange={(e) => changeStatus(a._id, e.target.value)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none"
                        >
                          {['pending', 'approved', 'completed', 'cancelled', 'rejected'].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1.5">
                          {a.consultation && (
                            <button
                              onClick={() => viewConsultation(a._id)}
                              title="View consultation"
                              className="rounded-lg border border-brand-200 p-2 text-brand-600 hover:bg-brand-50"
                            >
                              <FileText className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(a._id)}
                            title="Delete appointment"
                            className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <ConsultationModal
        isOpen={consultOpen}
        onClose={() => setConsultOpen(false)}
        consultation={consultData}
      />
    </div>
  );
};

export default AdminAppointmentsPage;
