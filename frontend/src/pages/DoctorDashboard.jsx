import { useEffect, useState, useCallback } from 'react';
import {
  Calendar,
  Clock,
  Check,
  X,
  Stethoscope,
  Plus,
  Trash2,
  FileText,
  User,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import ConsultationModal from '../components/ConsultationModal';
import { formatDate } from '../utils/format';

const EMPTY_PRESCRIPTION = { medicine: '', dosage: '', duration: '', instructions: '' };

const DoctorDashboard = () => {
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  // Consultation Editor Modal
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [savingConsult, setSavingConsult] = useState(false);
  const [consultForm, setConsultForm] = useState({
    consultationNotes: '',
    diagnosis: '',
    followUpDate: '',
    vitals: { bloodPressure: '', heartRate: '', temperature: '', weight: '' },
    prescriptions: [{ ...EMPTY_PRESCRIPTION }],
  });

  // Consultation Viewer Modal
  const [viewerData, setViewerData] = useState(null);
  const [viewerOpen, setViewerOpen] = useState(false);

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

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      showToast(`Appointment ${status}.`);
      loadAppointments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update status.', 'error');
    }
  };

  const openConsultationEditor = async (appt) => {
    setSelectedAppt(appt);
    try {
      const { data } = await api.get(`/consultations/appointment/${appt._id}`);
      const c = data.data;
      setConsultForm({
        consultationNotes: c.consultationNotes || '',
        diagnosis: c.diagnosis || '',
        followUpDate: c.followUpDate || '',
        vitals: {
          bloodPressure: c.vitals?.bloodPressure || '',
          heartRate: c.vitals?.heartRate || '',
          temperature: c.vitals?.temperature || '',
          weight: c.vitals?.weight || '',
        },
        prescriptions:
          c.prescriptions?.length > 0 ? c.prescriptions : [{ ...EMPTY_PRESCRIPTION }],
      });
    } catch {
      setConsultForm({
        consultationNotes: '',
        diagnosis: '',
        followUpDate: '',
        vitals: { bloodPressure: '', heartRate: '', temperature: '', weight: '' },
        prescriptions: [{ ...EMPTY_PRESCRIPTION }],
      });
    }
    setEditorOpen(true);
  };

  const handleSaveConsultation = async (e) => {
    e.preventDefault();
    if (!selectedAppt) return;
    setSavingConsult(true);
    try {
      await api.post('/consultations', {
        appointmentId: selectedAppt._id,
        ...consultForm,
      });
      showToast('Consultation saved & appointment marked completed.');
      setEditorOpen(false);
      loadAppointments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save consultation.', 'error');
    } finally {
      setSavingConsult(false);
    }
  };

  const openViewer = async (apptId) => {
    try {
      const { data } = await api.get(`/consultations/appointment/${apptId}`);
      setViewerData(data.data);
      setViewerOpen(true);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not load consultation.', 'error');
    }
  };

  const updatePrescriptionRow = (index, field, value) => {
    setConsultForm((prev) => {
      const rows = [...prev.prescriptions];
      rows[index] = { ...rows[index], [field]: value };
      return { ...prev, prescriptions: rows };
    });
  };

  const addPrescriptionRow = () => {
    setConsultForm((prev) => ({
      ...prev,
      prescriptions: [...prev.prescriptions, { ...EMPTY_PRESCRIPTION }],
    }));
  };

  const removePrescriptionRow = (index) => {
    setConsultForm((prev) => ({
      ...prev,
      prescriptions: prev.prescriptions.filter((_, i) => i !== index),
    }));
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
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Doctor Workspace</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">{user?.name}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {profile?.department} {profile?.specialization ? `• ${profile.specialization}` : ''}
        </p>
      </div>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Assigned Visits', value: counts.total, color: 'text-slate-900' },
          { label: 'Awaiting Action', value: counts.pending, color: 'text-amber-600' },
          { label: 'Approved Queue', value: counts.approved, color: 'text-sky-600' },
          { label: 'Completed', value: counts.completed, color: 'text-emerald-600' },
        ].map((stat) => (
          <div key={stat.label} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{stat.label}</p>
            <p className={`mt-2 text-3xl font-extrabold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2">
        {['all', 'pending', 'approved', 'completed', 'rejected', 'cancelled'].map((tab) => (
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

      {/* Appointments */}
      <div className="mt-5">
        {loading ? (
          <LoadingSpinner label="Loading assigned appointments..." />
        ) : filtered.length === 0 ? (
          <div className="card py-16 text-center">
            <Stethoscope className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-base font-bold text-slate-800">No appointments in this view</h3>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((appt) => {
              const p = appt.patientId;
              return (
                <div key={appt._id} className="card p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="flex items-center gap-1.5 text-base font-bold text-slate-900">
                          <User className="h-4 w-4 text-brand-600" />
                          {p?.name || 'Patient'}
                        </span>
                        <StatusBadge status={appt.status} />
                        {p?.bloodGroup && (
                          <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                            {p.bloodGroup}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {p?.email} {p?.phone ? `• ${p.phone}` : ''}
                        {p?.gender ? ` • ${p.gender}` : ''}
                        {p?.dateOfBirth ? ` • DOB: ${formatDate(p.dateOfBirth)}` : ''}
                      </p>
                      {p?.allergies && p.allergies.toLowerCase() !== 'none' && (
                        <p className="text-xs font-medium text-amber-700">Allergies: {p.allergies}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-700">
                        <span className="flex items-center gap-1 font-medium">
                          <Calendar className="h-3.5 w-3.5 text-brand-600" /> {appt.appointmentDate}
                        </span>
                        <span className="flex items-center gap-1 font-medium">
                          <Clock className="h-3.5 w-3.5 text-brand-600" /> {appt.appointmentTime}
                        </span>
                        <span className="text-slate-600">Reason: {appt.reason}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {appt.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateStatus(appt._id, 'approved')}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => updateStatus(appt._id, 'rejected')}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                          >
                            <X className="h-3.5 w-3.5" /> Reject
                          </button>
                        </>
                      )}

                      {['approved', 'completed'].includes(appt.status) && (
                        <button
                          onClick={() => openConsultationEditor(appt)}
                          className="btn-primary py-2 text-xs"
                        >
                          <Stethoscope className="h-3.5 w-3.5" />
                          {appt.consultation ? 'Edit Consultation' : 'Add Consultation'}
                        </button>
                      )}

                      {appt.consultation && (
                        <button
                          onClick={() => openViewer(appt._id)}
                          className="btn-secondary py-2 text-xs"
                        >
                          <FileText className="h-3.5 w-3.5" /> View
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Consultation Editor Modal */}
      <Modal
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        title="Consultation Details"
        subtitle={
          selectedAppt
            ? `${selectedAppt.patientId?.name} • ${selectedAppt.appointmentDate} at ${selectedAppt.appointmentTime}`
            : ''
        }
        size="xl"
      >
        <form onSubmit={handleSaveConsultation} className="space-y-5">
          {/* Vitals */}
          <div>
            <h4 className="mb-2 text-sm font-bold text-slate-800">Patient Vitals (Optional)</h4>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <input
                className="input-field"
                placeholder="BP (e.g. 120/80)"
                value={consultForm.vitals.bloodPressure}
                onChange={(e) =>
                  setConsultForm({
                    ...consultForm,
                    vitals: { ...consultForm.vitals, bloodPressure: e.target.value },
                  })
                }
              />
              <input
                className="input-field"
                placeholder="Pulse (e.g. 74 bpm)"
                value={consultForm.vitals.heartRate}
                onChange={(e) =>
                  setConsultForm({
                    ...consultForm,
                    vitals: { ...consultForm.vitals, heartRate: e.target.value },
                  })
                }
              />
              <input
                className="input-field"
                placeholder="Temp (e.g. 98.6 °F)"
                value={consultForm.vitals.temperature}
                onChange={(e) =>
                  setConsultForm({
                    ...consultForm,
                    vitals: { ...consultForm.vitals, temperature: e.target.value },
                  })
                }
              />
              <input
                className="input-field"
                placeholder="Weight (e.g. 70 kg)"
                value={consultForm.vitals.weight}
                onChange={(e) =>
                  setConsultForm({
                    ...consultForm,
                    vitals: { ...consultForm.vitals, weight: e.target.value },
                  })
                }
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="label">Diagnosis *</label>
              <input
                required
                className="input-field"
                placeholder="e.g. Acute Viral Upper Respiratory Infection"
                value={consultForm.diagnosis}
                onChange={(e) => setConsultForm({ ...consultForm, diagnosis: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Follow-up Date</label>
              <input
                type="date"
                className="input-field"
                value={consultForm.followUpDate}
                onChange={(e) => setConsultForm({ ...consultForm, followUpDate: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="label">Consultation Notes *</label>
            <textarea
              required
              rows={3}
              className="input-field"
              placeholder="Observations, clinical findings, lifestyle advice..."
              value={consultForm.consultationNotes}
              onChange={(e) =>
                setConsultForm({ ...consultForm, consultationNotes: e.target.value })
              }
            />
          </div>

          {/* Demo prescriptions */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="label mb-0">Prescription (Demo Only)</label>
              <button
                type="button"
                onClick={addPrescriptionRow}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                <Plus className="h-3.5 w-3.5" /> Add Medicine
              </button>
            </div>
            <div className="space-y-2.5">
              {consultForm.prescriptions.map((row, idx) => (
                <div key={idx} className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12">
                  <input
                    className="input-field sm:col-span-3"
                    placeholder="Medicine name"
                    value={row.medicine}
                    onChange={(e) => updatePrescriptionRow(idx, 'medicine', e.target.value)}
                  />
                  <input
                    className="input-field sm:col-span-3"
                    placeholder="Dosage (e.g. 1-0-1)"
                    value={row.dosage}
                    onChange={(e) => updatePrescriptionRow(idx, 'dosage', e.target.value)}
                  />
                  <input
                    className="input-field sm:col-span-2"
                    placeholder="Duration"
                    value={row.duration}
                    onChange={(e) => updatePrescriptionRow(idx, 'duration', e.target.value)}
                  />
                  <input
                    className="input-field sm:col-span-3"
                    placeholder="Instructions"
                    value={row.instructions}
                    onChange={(e) => updatePrescriptionRow(idx, 'instructions', e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removePrescriptionRow(idx)}
                    disabled={consultForm.prescriptions.length === 1}
                    className="flex items-center justify-center rounded-lg p-2 text-rose-500 hover:bg-rose-50 disabled:opacity-30 sm:col-span-1"
                    aria-label="Remove medicine"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button type="button" onClick={() => setEditorOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={savingConsult} className="btn-primary">
              {savingConsult ? 'Saving...' : 'Save Consultation & Complete'}
            </button>
          </div>
        </form>
      </Modal>

      <ConsultationModal
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        consultation={viewerData}
      />
    </div>
  );
};

export default DoctorDashboard;
