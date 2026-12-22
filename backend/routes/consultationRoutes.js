const express = require('express');
const Consultation = require('../models/Consultation');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/consultations
// @desc    Create or update consultation details for an appointment (marks appointment completed)
// @access  Doctor, Admin
router.post('/', protect, authorize('doctor', 'admin'), async (req, res, next) => {
  try {
    const {
      appointmentId,
      consultationNotes,
      diagnosis,
      prescriptions,
      vitals,
      followUpDate,
    } = req.body;

    if (!appointmentId || !consultationNotes || !diagnosis) {
      return res.status(400).json({
        success: false,
        message: 'Appointment ID, consultation notes, and diagnosis are required.',
      });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (
      req.user.role === 'doctor' &&
      appointment.doctorId.toString() !== req.doctorProfile?._id?.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'You can only add consultation details for your own assigned appointments.',
      });
    }

    const cleanedPrescriptions = Array.isArray(prescriptions)
      ? prescriptions.filter((p) => p && p.medicine && p.dosage && p.duration)
      : [];

    let consultation = await Consultation.findOne({ appointmentId: appointment._id });

    if (consultation) {
      consultation.consultationNotes = consultationNotes.trim();
      consultation.diagnosis = diagnosis.trim();
      consultation.prescriptions = cleanedPrescriptions;
      consultation.vitals = vitals || consultation.vitals;
      consultation.followUpDate = followUpDate || '';
      await consultation.save();
    } else {
      consultation = await Consultation.create({
        appointmentId: appointment._id,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        consultationNotes: consultationNotes.trim(),
        diagnosis: diagnosis.trim(),
        prescriptions: cleanedPrescriptions,
        vitals: vitals || {},
        followUpDate: followUpDate || '',
        isDemoPrescription: true,
      });
    }

    // Automatically mark appointment as completed when consultation is saved
    if (appointment.status !== 'completed') {
      appointment.status = 'completed';
      await appointment.save();
    }

    const populated = await Consultation.findById(consultation._id)
      .populate('patientId', 'name email phone gender dateOfBirth bloodGroup allergies')
      .populate('doctorId', 'name department specialization')
      .populate('appointmentId', 'appointmentDate appointmentTime reason status');

    res.status(201).json({
      success: true,
      message: 'Consultation saved successfully. Appointment marked as completed.',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/consultations
// @desc    Get consultations scoped by role
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'patient') {
      if (!req.patientProfile) return res.json({ success: true, count: 0, data: [] });
      filter.patientId = req.patientProfile._id;
    } else if (req.user.role === 'doctor') {
      if (!req.doctorProfile) return res.json({ success: true, count: 0, data: [] });
      filter.doctorId = req.doctorProfile._id;
    }

    const consultations = await Consultation.find(filter)
      .populate('patientId', 'name email phone gender dateOfBirth bloodGroup')
      .populate('doctorId', 'name department specialization')
      .populate('appointmentId', 'appointmentDate appointmentTime reason status')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: consultations.length,
      data: consultations,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/consultations/appointment/:appointmentId
// @desc    Get consultation by appointment ID
// @access  Private (authorized users)
router.get('/appointment/:appointmentId', protect, async (req, res, next) => {
  try {
    const consultation = await Consultation.findOne({
      appointmentId: req.params.appointmentId,
    })
      .populate('patientId', 'name email phone gender dateOfBirth bloodGroup allergies')
      .populate('doctorId', 'name department specialization roomNumber')
      .populate('appointmentId', 'appointmentDate appointmentTime reason status');

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: 'No consultation record found for this appointment.',
      });
    }

    const isOwnerPatient =
      req.user.role === 'patient' &&
      consultation.patientId._id.toString() === req.patientProfile?._id?.toString();
    const isAssignedDoctor =
      req.user.role === 'doctor' &&
      consultation.doctorId._id.toString() === req.doctorProfile?._id?.toString();

    if (req.user.role !== 'admin' && !isOwnerPatient && !isAssignedDoctor) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this consultation record.',
      });
    }

    res.json({
      success: true,
      data: consultation,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/consultations/patient/:patientId
// @desc    Get consultation history for a patient
// @access  Admin, assigned Doctor, or owning Patient
router.get('/patient/:patientId', protect, async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found.',
      });
    }

    if (req.user.role === 'patient' && patient.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied.',
      });
    }

    if (req.user.role === 'doctor') {
      const hasAppointment = await Appointment.exists({
        patientId: patient._id,
        doctorId: req.doctorProfile?._id,
      });
      if (!hasAppointment) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. This patient has no appointments assigned to you.',
        });
      }
    }

    const consultations = await Consultation.find({ patientId: patient._id })
      .populate('doctorId', 'name department specialization')
      .populate('appointmentId', 'appointmentDate appointmentTime reason status')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: consultations.length,
      data: consultations,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
