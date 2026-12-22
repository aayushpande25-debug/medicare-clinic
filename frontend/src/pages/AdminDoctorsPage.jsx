import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Power, Stethoscope } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { formatCurrency, getInitials } from '../utils/format';

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DEFAULT_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM',
];

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  phone: '',
  department: '',
  specialization: '',
  qualification: 'MBBS, MD',
  experienceYears: 5,
  consultationFee: 800,
  roomNumber: 'Room 101',
  bio: '',
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  startTime: '09:00 AM',
  endTime: '05:00 PM',
};

const AdminDoctorsPage = () => {
  const { showToast } = useToast();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/doctors', { params: { includeInactive: 'true' } });
      setDoctors(data.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load doctors.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const openAdd = () => {
    setEditingDoctor(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (doc) => {
    setEditingDoctor(doc);
    setForm({
      name: doc.name,
      email: doc.email,
      password: '',
      phone: doc.phone,
      department: doc.department,
      specialization: doc.specialization,
      qualification: doc.qualification || '',
      experienceYears: doc.experienceYears || 0,
      consultationFee: doc.consultationFee,
      roomNumber: doc.roomNumber || '',
      bio: doc.bio || '',
      days: doc.availability?.days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      startTime: doc.availability?.startTime || '09:00 AM',
      endTime: doc.availability?.endTime || '05:00 PM',
    });
    setModalOpen(true);
  };

  const toggleDay = (day) => {
    setForm((prev) => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter((d) => d !== day)
        : [...prev.days, day],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      email: form.email,
      ...(form.password && { password: form.password }),
      phone: form.phone,
      department: form.department,
      specialization: form.specialization,
      qualification: form.qualification,
      experienceYears: Number(form.experienceYears),
      consultationFee: Number(form.consultationFee),
      roomNumber: form.roomNumber,
      bio: form.bio,
      availability: {
        days: form.days,
        startTime: form.startTime,
        endTime: form.endTime,
        timeSlots: editingDoctor?.availability?.timeSlots?.length
          ? editingDoctor.availability.timeSlots
          : DEFAULT_SLOTS,
      },
    };

    try {
      if (editingDoctor) {
        await api.put(`/doctors/${editingDoctor._id}`, payload);
        showToast('Doctor updated successfully.');
      } else {
        await api.post('/doctors', payload);
        showToast('New doctor added successfully.');
      }
      setModalOpen(false);
      loadDoctors();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save doctor.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (doc) => {
    try {
      await api.patch(`/doctors/${doc._id}/status`, { isActive: !doc.isActive });
      showToast(`Doctor ${!doc.isActive ? 'activated' : 'deactivated'}.`);
      loadDoctors();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update status.', 'error');
    }
  };

  const handleDelete = async (doc) => {
    if (!window.confirm(`Remove ${doc.name}? Doctors with existing appointments will be deactivated to preserve history.`)) {
      return;
    }
    try {
      const { data } = await api.delete(`/doctors/${doc._id}`);
      showToast(data.message, data.deactivated ? 'info' : 'success');
      loadDoctors();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete doctor.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Admin Console</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Doctor Management</h1>
          <p className="mt-1 text-sm text-slate-500">Add new physicians, update profiles, fees, and availability schedules.</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Doctor
        </button>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Loading doctors..." />
        ) : doctors.length === 0 ? (
          <div className="card py-16 text-center">
            <Stethoscope className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-base font-bold text-slate-800">No doctors registered</h3>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Doctor</th>
                    <th className="px-5 py-3.5">Department</th>
                    <th className="px-5 py-3.5">Fee</th>
                    <th className="px-5 py-3.5">Availability</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {doctors.map((doc) => (
                    <tr key={doc._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-xs font-bold text-brand-700">
                            {getInitials(doc.name)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{doc.name}</p>
                            <p className="text-xs text-slate-400">{doc.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">{doc.department}</p>
                        <p className="text-xs text-slate-500">{doc.specialization}</p>
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {formatCurrency(doc.consultationFee)}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <p>{doc.availability?.days?.join(', ')}</p>
                        <p className="text-slate-400">
                          {doc.availability?.startTime} – {doc.availability?.endTime}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            doc.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {doc.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => openEdit(doc)}
                            title="Edit doctor"
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => toggleStatus(doc)}
                            title={doc.isActive ? 'Deactivate' : 'Activate'}
                            className={`rounded-lg border p-2 ${
                              doc.isActive
                                ? 'border-amber-200 text-amber-600 hover:bg-amber-50'
                                : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                            }`}
                          >
                            <Power className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(doc)}
                            title="Delete doctor"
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

      {/* Add/Edit Doctor Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingDoctor ? `Edit ${editingDoctor.name}` : 'Add New Doctor'}
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Full Name *</label>
              <input
                required
                className="input-field"
                placeholder="Dr. Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Email Address *</label>
              <input
                required
                type="email"
                disabled={Boolean(editingDoctor)}
                className="input-field disabled:bg-slate-50"
                placeholder="doctor@medicare.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {!editingDoctor && (
              <div>
                <label className="label">Initial Login Password *</label>
                <input
                  required
                  type="password"
                  minLength={6}
                  className="input-field"
                  placeholder="Min 6 characters"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
            )}
            <div>
              <label className="label">Phone Number *</label>
              <input
                required
                className="input-field"
                placeholder="+91 98765 00000"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Room Number</label>
              <input
                className="input-field"
                placeholder="Room 201"
                value={form.roomNumber}
                onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Department *</label>
              <input
                required
                className="input-field"
                placeholder="e.g. Cardiology"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Specialization *</label>
              <input
                required
                className="input-field"
                placeholder="e.g. Interventional Cardiologist"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Qualification</label>
              <input
                className="input-field"
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Experience (Years)</label>
              <input
                type="number"
                min={0}
                className="input-field"
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Consultation Fee (₹) *</label>
              <input
                required
                type="number"
                min={0}
                className="input-field"
                value={form.consultationFee}
                onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="label">Available Days</label>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    form.days.includes(day)
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Start Time</label>
              <input
                className="input-field"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
            </div>
            <div>
              <label className="label">End Time</label>
              <input
                className="input-field"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="label">Short Bio</label>
            <textarea
              rows={2}
              className="input-field"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editingDoctor ? 'Update Doctor' : 'Create Doctor'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDoctorsPage;
