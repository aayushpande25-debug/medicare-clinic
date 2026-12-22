import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Clock,
  MapPin,
  Phone,
  Mail,
  Calendar,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency, getInitials, getTodayISO } from '../utils/format';

const DoctorDetailPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(getTodayISO());
  const [slotInfo, setSlotInfo] = useState(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    const loadDoctor = async () => {
      try {
        const { data } = await api.get(`/doctors/${id}`);
        setDoctor(data.data);
      } catch {
        setDoctor(null);
      } finally {
        setLoading(false);
      }
    };
    loadDoctor();
  }, [id]);

  const loadSlots = useCallback(async () => {
    if (!date || !id) return;
    setSlotsLoading(true);
    setSelectedSlot('');
    try {
      const { data } = await api.get(`/doctors/${id}/available-slots`, {
        params: { date },
      });
      setSlotInfo(data.data);
    } catch {
      setSlotInfo(null);
    } finally {
      setSlotsLoading(false);
    }
  }, [id, date]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in as a patient to book an appointment.', 'info');
      navigate('/login');
      return;
    }
    if (user.role !== 'patient') {
      showToast('Only patient accounts can book appointments from this page.', 'error');
      return;
    }
    if (!selectedSlot) {
      showToast('Please select an available time slot.', 'error');
      return;
    }

    setBooking(true);
    try {
      await api.post('/appointments', {
        doctorId: doctor._id,
        appointmentDate: date,
        appointmentTime: selectedSlot,
        reason,
      });
      showToast('Appointment booked successfully!');
      navigate('/patient/dashboard');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not book appointment.', 'error');
      loadSlots();
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading doctor profile..." />;

  if (!doctor) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-slate-800">Doctor not found</h2>
        <Link to="/doctors" className="btn-primary mt-4">
          Back to Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/doctors"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Doctors
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Profile column */}
        <div className="lg:col-span-5">
          <div className="card p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-teal-700 text-2xl font-extrabold text-white shadow">
                {getInitials(doctor.name)}
              </div>
              <div>
                <span className="inline-block rounded-full bg-brand-50 px-3 py-0.5 text-xs font-semibold text-brand-700">
                  {doctor.department}
                </span>
                <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900">{doctor.name}</h1>
                <p className="text-sm text-slate-500">{doctor.specialization}</p>
              </div>
            </div>

            {doctor.bio && (
              <p className="mt-5 text-sm leading-relaxed text-slate-600">{doctor.bio}</p>
            )}

            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
              <p className="flex items-center gap-2.5">
                <Award className="h-4 w-4 text-brand-600" />
                <span>{doctor.qualification} • <strong>{doctor.experienceYears} years</strong> experience</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-brand-600" />
                <span>{doctor.availability?.days?.join(', ')} • {doctor.availability?.startTime} – {doctor.availability?.endTime}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-brand-600" />
                <span>{doctor.roomNumber || 'Main Clinic'}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-brand-600" />
                <span>{doctor.phone}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-brand-600" />
                <span>{doctor.email}</span>
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3.5">
              <span className="text-sm font-medium text-brand-800">Consultation Fee</span>
              <span className="text-xl font-extrabold text-brand-900">
                {formatCurrency(doctor.consultationFee)}
              </span>
            </div>
          </div>
        </div>

        {/* Booking column */}
        <div className="lg:col-span-7">
          <div className="card p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <Calendar className="h-5 w-5 text-brand-600" />
              <h2 className="text-xl font-bold text-slate-900">Book an Appointment</h2>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Select a date and an open time slot. Already booked slots are automatically disabled.
            </p>

            {!doctor.isActive ? (
              <div className="mt-6 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                <AlertCircle className="h-5 w-5 shrink-0" />
                This doctor is currently inactive and not accepting new bookings.
              </div>
            ) : (
              <form onSubmit={handleBook} className="mt-6 space-y-5">
                <div>
                  <label htmlFor="date" className="label">Appointment Date</label>
                  <input
                    id="date"
                    type="date"
                    min={getTodayISO()}
                    required
                    className="input-field max-w-xs"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="label mb-0">Available Time Slots</label>
                    {slotInfo && (
                      <span className="text-xs font-medium text-slate-500">
                        {slotInfo.dayName} • {slotInfo.slots.filter((s) => s.available).length} open
                      </span>
                    )}
                  </div>

                  {slotsLoading ? (
                    <div className="py-6 text-sm text-slate-500">Checking live slot availability...</div>
                  ) : slotInfo && !slotInfo.isWorkingDay ? (
                    <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      Dr. {doctor.name.replace(/^Dr\.\s*/i, '')} does not consult on {slotInfo.dayName}s. Please pick another date.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {slotInfo?.slots?.map((slot) => {
                        const isSelected = selectedSlot === slot.time;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => setSelectedSlot(slot.time)}
                            className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                              !slot.available
                                ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through'
                                : isSelected
                                ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700'
                            }`}
                          >
                            {slot.time}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="reason" className="label">Reason for Visit *</label>
                  <textarea
                    id="reason"
                    rows={3}
                    required
                    className="input-field"
                    placeholder="Briefly describe your symptoms or reason for consultation..."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </div>

                {selectedSlot && (
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      Selected: <strong>{date}</strong> at <strong>{selectedSlot}</strong> with {doctor.name}
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={booking || !selectedSlot || (slotInfo && !slotInfo.isWorkingDay)}
                  className="btn-primary w-full py-3"
                >
                  {booking
                    ? 'Confirming Booking...'
                    : isAuthenticated
                    ? 'Confirm Appointment'
                    : 'Sign In & Book Appointment'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetailPage;
