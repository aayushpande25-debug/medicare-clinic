import { useEffect, useState } from 'react';
import { Users, Search, Eye } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/format';

const AdminPatientsPage = () => {
  const { showToast } = useToast();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/patients', {
          params: search.trim() ? { search: search.trim() } : {},
        });
        setPatients(data.data);
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to load patients.', 'error');
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [search, showToast]);

  const viewRecord = async (patientId) => {
    try {
      const { data } = await api.get(`/patients/${patientId}`);
      setRecord(data.data);
      setModalOpen(true);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not load patient record.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Admin Console</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Patient Directory</h1>
        <p className="mt-1 text-sm text-slate-500">Registered patients and their visit histories.</p>
      </div>

      <div className="card mt-6 mb-6 p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input-field pl-10"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading patients..." />
      ) : patients.length === 0 ? (
        <div className="card py-16 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-slate-800">No patients found</h3>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Patient Name</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">DOB / Gender</th>
                  <th className="px-5 py-3.5">Blood Group</th>
                  <th className="px-5 py-3.5">Registered</th>
                  <th className="px-5 py-3.5 text-right">Record</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-semibold text-slate-900">{p.name}</td>
                    <td className="px-5 py-4 text-slate-600">
                      <p>{p.email}</p>
                      <p className="text-xs text-slate-400">{p.phone || '—'}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <p>{formatDate(p.dateOfBirth)}</p>
                      <p className="capitalize text-slate-400">{p.gender || '—'}</p>
                    </td>
                    <td className="px-5 py-4">
                      {p.bloodGroup ? (
                        <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">
                          {p.bloodGroup}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">{formatDate(p.createdAt)}</td>
                    <td className="px-5 py-4 text-right">
                      <button onClick={() => viewRecord(p._id)} className="btn-secondary py-1.5 text-xs">
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={record?.patient?.name || 'Patient Record'}
        subtitle={record?.patient?.email}
        size="lg"
      >
        {record && (
          <div className="space-y-5">
            <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
              <p><span className="text-slate-500">Phone:</span> <strong>{record.patient.phone || '—'}</strong></p>
              <p><span className="text-slate-500">DOB:</span> <strong>{formatDate(record.patient.dateOfBirth)}</strong></p>
              <p><span className="text-slate-500">Gender:</span> <strong className="capitalize">{record.patient.gender || '—'}</strong></p>
              <p><span className="text-slate-500">Blood Group:</span> <strong>{record.patient.bloodGroup || '—'}</strong></p>
              <p className="sm:col-span-2"><span className="text-slate-500">Address:</span> <strong>{record.patient.address || '—'}</strong></p>
              <p className="sm:col-span-2"><span className="text-slate-500">Allergies:</span> <strong>{record.patient.allergies || 'None'}</strong></p>
              {record.patient.emergencyContact?.name && (
                <p className="sm:col-span-2">
                  <span className="text-slate-500">Emergency Contact:</span>{' '}
                  <strong>{record.patient.emergencyContact.name} ({record.patient.emergencyContact.phone})</strong>
                </p>
              )}
            </div>

            <div>
              <h4 className="mb-2 text-sm font-bold text-slate-800">Appointments ({record.appointments.length})</h4>
              {record.appointments.length === 0 ? (
                <p className="text-xs italic text-slate-400">No appointments booked yet.</p>
              ) : (
                <div className="space-y-2">
                  {record.appointments.map((a) => (
                    <div key={a._id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-slate-800">{a.doctorId?.name} • {a.appointmentDate} at {a.appointmentTime}</p>
                        <p className="text-slate-500">{a.reason}</p>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminPatientsPage;
