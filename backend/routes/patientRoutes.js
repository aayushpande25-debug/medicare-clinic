const express = require('express');
const Patient = require('../models/Patient');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Consultation = require('../models/Consultation');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/patients/me
// @desc    Get logged-in patient's profile
// @access  Patient
router.get('/me', protect, authorize('patient'), async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found.',
      });
    }
    res.json({
      success: true,
      data: patient,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/patients/me
// @desc    Update logged-in patient's profile
// @access  Patient
router.put('/me', protect, authorize('patient'), async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found.',
      });
    }

    const allowedFields = [
      'name',
      'phone',
      'dateOfBirth',
      'gender',
      'bloodGroup',
      'address',
      'emergencyContact',
      'allergies',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        patient[field] = req.body[field];
      }
    }

    await patient.save();

    if (req.body.name !== undefined) {
      await User.findByIdAndUpdate(req.user._id, { name: req.body.name });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      data: patient,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/patients
// @desc    List all patients (Admin) or patients assigned to logged-in Doctor
// @access  Admin, Doctor
router.get('/', protect, authorize('admin', 'doctor'), async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = {};

    if (req.user.role === 'doctor') {
      if (!req.doctorProfile) {
        return res.json({ success: true, count: 0, data: [] });
      }
      const patientIds = await Appointment.distinct('patientId', {
        doctorId: req.doctorProfile._id,
      });
      filter._id = { $in: patientIds };
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const patients = await Patient.find(filter).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: patients.length,
      data: patients,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/patients/:id
// @desc    View a single patient record with appointment & consultation history
// @access  Admin, assigned Doctor, or owning Patient
router.get('/:id', protect, async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found.',
      });
    }

    if (req.user.role === 'patient' && patient.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own medical record.',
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

    const appointments = await Appointment.find({ patientId: patient._id })
      .populate('doctorId', 'name department specialization consultationFee roomNumber')
      .sort({ appointmentDate: -1, createdAt: -1 });

    const consultations = await Consultation.find({ patientId: patient._id })
      .populate('doctorId', 'name department specialization')
      .populate('appointmentId', 'appointmentDate appointmentTime reason')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        patient,
        appointments,
        consultations,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
