import { Pill, FileText, Activity, Calendar, AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import { formatDate } from '../utils/format';

const ConsultationModal = ({ isOpen, onClose, consultation }) => {
  if (!consultation) return null;

  const doctor = consultation.doctorId;
  const patient = consultation.patientId;
  const appt = consultation.appointmentId;
  const vitals = consultation.vitals || {};

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Consultation Summary"
      subtitle={
        appt
          ? `Visit on ${appt.appointmentDate} at ${appt.appointmentTime}`
          : `Recorded on ${formatDate(consultation.createdAt)}`
      }
      size="lg"
    >
      <div className="space-y-5">
        <div className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Patient</p>
            <p className="mt-1 font-semibold text-slate-900">{patient?.name || 'Patient'}</p>
            {patient?.gender && (
              <p className="text-xs capitalize text-slate-500">
                {patient.gender} {patient.bloodGroup ? `• Blood Group ${patient.bloodGroup}` : ''}
              </p>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Doctor</p>
            <p className="mt-1 font-semibold text-slate-900">{doctor?.name || 'Doctor'}</p>
            <p className="text-xs text-slate-500">
              {doctor?.department} {doctor?.specialization ? `• ${doctor.specialization}` : ''}
            </p>
          </div>
        </div>

        {(vitals.bloodPressure || vitals.heartRate || vitals.temperature || vitals.weight) && (
          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <Activity className="h-4 w-4 text-brand-600" /> Vitals
            </h4>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {vitals.bloodPressure && (
                <div className="rounded-lg border border-slate-200 p-2.5 text-center">
                  <p className="text-[11px] text-slate-400">Blood Pressure</p>
                  <p className="text-sm font-semibold text-slate-800">{vitals.bloodPressure}</p>
                </div>
              )}
              {vitals.heartRate && (
                <div className="rounded-lg border border-slate-200 p-2.5 text-center">
                  <p className="text-[11px] text-slate-400">Heart Rate</p>
                  <p className="text-sm font-semibold text-slate-800">{vitals.heartRate}</p>
                </div>
              )}
              {vitals.temperature && (
                <div className="rounded-lg border border-slate-200 p-2.5 text-center">
                  <p className="text-[11px] text-slate-400">Temperature</p>
                  <p className="text-sm font-semibold text-slate-800">{vitals.temperature}</p>
                </div>
              )}
              {vitals.weight && (
                <div className="rounded-lg border border-slate-200 p-2.5 text-center">
                  <p className="text-[11px] text-slate-400">Weight</p>
                  <p className="text-sm font-semibold text-slate-800">{vitals.weight}</p>
                </div>
              )}
            </div>
          </div>
        )}

        <div>
          <h4 className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-800">
            <FileText className="h-4 w-4 text-brand-600" /> Diagnosis
          </h4>
          <div className="rounded-lg border border-brand-100 bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-900">
            {consultation.diagnosis}
          </div>
        </div>

        <div>
          <h4 className="mb-1.5 text-sm font-bold text-slate-800">Consultation Notes</h4>
          <p className="whitespace-pre-line rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-700">
            {consultation.consultationNotes}
          </p>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <Pill className="h-4 w-4 text-brand-600" /> Prescription (Demo Only)
            </h4>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
              <AlertTriangle className="h-3 w-3" /> Demo Data
            </span>
          </div>

          {consultation.prescriptions?.length > 0 ? (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Medicine</th>
                    <th className="px-4 py-2.5">Dosage</th>
                    <th className="px-4 py-2.5">Duration</th>
                    <th className="px-4 py-2.5">Instructions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {consultation.prescriptions.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2.5 font-medium text-slate-900">{item.medicine}</td>
                      <td className="px-4 py-2.5 text-slate-600">{item.dosage}</td>
                      <td className="px-4 py-2.5 text-slate-600">{item.duration}</td>
                      <td className="px-4 py-2.5 text-slate-500">{item.instructions || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm italic text-slate-400">No medicines prescribed.</p>
          )}
        </div>

        {consultation.followUpDate && (
          <div className="flex items-center gap-2 rounded-lg border border-sky-100 bg-sky-50 px-4 py-2.5 text-sm text-sky-800">
            <Calendar className="h-4 w-4 text-sky-600" />
            <span>
              Recommended follow-up date: <strong>{consultation.followUpDate}</strong>
            </span>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ConsultationModal;
