import { useEffect, useState } from 'react';
import { Save, User } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner } from '../components/LoadingSpinner';

const PatientProfilePage = () => {
  const { refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
    address: '',
    allergies: '',
    emergencyContact: { name: '', phone: '' },
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await api.get('/patients/me');
        const p = data.data;
        setForm({
          name: p.name || '',
          email: p.email || '',
          phone: p.phone || '',
          dateOfBirth: p.dateOfBirth ? p.dateOfBirth.split('T')[0] : '',
          gender: p.gender || '',
          bloodGroup: p.bloodGroup || '',
          address: p.address || '',
          allergies: p.allergies || '',
          emergencyContact: {
            name: p.emergencyContact?.name || '',
            phone: p.emergencyContact?.phone || '',
          },
        });
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to load profile.', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [showToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { email, ...payload } = form;
      await api.put('/patients/me', payload);
      await refreshProfile();
      showToast('Profile updated successfully!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading profile..." />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
          <User className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Patient Profile</h1>
          <p className="text-sm text-slate-500">Keep your contact and medical information up to date.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5 p-6 sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Full Name</label>
            <input
              required
              className="input-field"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Email Address</label>
            <input className="input-field bg-slate-50 text-slate-500" value={form.email} disabled />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Phone Number</label>
            <input
              className="input-field"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Date of Birth</label>
            <input
              type="date"
              className="input-field"
              value={form.dateOfBirth}
              onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Gender</label>
            <select
              className="input-field"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Blood Group</label>
            <select
              className="input-field"
              value={form.bloodGroup}
              onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
            >
              <option value="">Select</option>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Known Allergies</label>
            <input
              className="input-field"
              placeholder="e.g. Penicillin, Dust, None"
              value={form.allergies}
              onChange={(e) => setForm({ ...form, allergies: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="label">Residential Address</label>
          <textarea
            rows={2}
            className="input-field"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div className="border-t border-slate-100 pt-5">
          <h3 className="mb-3 text-sm font-bold text-slate-800">Emergency Contact</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Contact Name</label>
              <input
                className="input-field"
                value={form.emergencyContact.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    emergencyContact: { ...form.emergencyContact, name: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <label className="label">Contact Phone</label>
              <input
                className="input-field"
                value={form.emergencyContact.phone}
                onChange={(e) =>
                  setForm({
                    ...form,
                    emergencyContact: { ...form.emergencyContact, phone: e.target.value },
                  })
                }
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className="btn-primary px-6">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PatientProfilePage;
