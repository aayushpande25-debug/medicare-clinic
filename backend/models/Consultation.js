const mongoose = require('mongoose');

const prescriptionItemSchema = new mongoose.Schema(
  {
    medicine: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    instructions: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const consultationSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: [true, 'Appointment reference is required'],
      unique: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    consultationNotes: {
      type: String,
      required: [true, 'Consultation notes are required'],
      trim: true,
    },
    diagnosis: {
      type: String,
      required: [true, 'Diagnosis is required'],
      trim: true,
    },
    prescriptions: {
      type: [prescriptionItemSchema],
      default: [],
    },
    vitals: {
      bloodPressure: { type: String, default: '', trim: true },
      heartRate: { type: String, default: '', trim: true },
      temperature: { type: String, default: '', trim: true },
      weight: { type: String, default: '', trim: true },
    },
    followUpDate: {
      type: String,
      default: '',
    },
    isDemoPrescription: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'consultations',
  }
);

module.exports = mongoose.model('Consultation', consultationSchema);
