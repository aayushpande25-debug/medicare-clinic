const express = require('express');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Consultation = require('../models/Consultation');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/appointments
// @desc    Book a new appointment (prevents duplicate doctor + date + time slot)
// @access  Patient, Admin
router.post('/', protect, authorize('patient', 'admin'), async (req, res, next) => {
  try {
    const { doctorId, patientId, appointmentDate, appointmentTime, reason } = req.body;

    if (!doctorId || !appointmentDate || !appointmentTime || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Doctor, appointment date, time slot, and reason are required.',
      });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate)) {
      return res.status(400).json({
        success: false,
        message: 'Appointment date must be in YYYY-MM-DD format.',
      });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Selected doctor is unavailable or does not exist.',
      });
    }

    let resolvedPatientId = patientId;
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ userId: req.user._id });
      if (!patient) {
        return res.status(404).json({
          success: false,
          message: 'Patient profile not found.',
        });
      }
      resolvedPatientId = patient._id;
    } else if (!resolvedPatientId) {
      return res.status(400).json({
        success: false,
        message: 'patientId is required when booking as Admin.',
      });
    }

    // Explicit application-level duplicate booking check
    const existingBooking = await Appointment.findOne({
      doctorId: doctor._id,
      appointmentDate,
      appointmentTime: appointmentTime.trim(),
      status: { $in: ['pending', 'approved', 'completed'] },
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: `Dr. ${doctor.name} is already booked on ${appointmentDate} at ${appointmentTime}. Please choose another slot.`,
      });
    }

    const appointment = await Appointment.create({
      patientId: resolvedPatientId,
      doctorId: doctor._id,
      appointmentDate,
      appointmentTime: appointmentTime.trim(),
      reason: reason.trim(),
      status: 'pending',
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email phone gender dateOfBirth bloodGroup')
      .populate('doctorId', 'name department specialization consultationFee roomNumber');

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/appointments
// @desc    Get appointments scoped by user role (admin: all, doctor: assigned, patient: own)
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const { status, date } = req.query;
    const filter = {};

    if (req.user.role === 'patient') {
      if (!req.patientProfile) {
        return res.json({ success: true, count: 0, data: [] });
      }
      filter.patientId = req.patientProfile._id;
    } else if (req.user.role === 'doctor') {
      if (!req.doctorProfile) {
        return res.json({ success: true, count: 0, data: [] });
      }
      filter.doctorId = req.doctorProfile._id;
    }

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (date) {
      filter.appointmentDate = date;
    }

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'name email phone gender dateOfBirth bloodGroup allergies')
      .populate('doctorId', 'name department specialization consultationFee roomNumber')
      .sort({ appointmentDate: -1, createdAt: -1 });

    // Attach consultation IDs so frontend knows which appointments have notes
    const appointmentIds = appointments.map((a) => a._id);
    const consultations = await Consultation.find({
      appointmentId: { $in: appointmentIds },
    }).select('_id appointmentId diagnosis');

    const consultMap = new Map(
      consultations.map((c) => [c.appointmentId.toString(), { id: c._id, diagnosis: c.diagnosis }])
    );

    const enriched = appointments.map((appt) => {
      const obj = appt.toObject();
      obj.consultation = consultMap.get(appt._id.toString()) || null;
      return obj;
    });

    res.json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/appointments/:id
// @desc    Get single appointment details (authorized users only)
// @access  Private
router.get('/:id', protect, async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'name email phone gender dateOfBirth bloodGroup allergies address emergencyContact')
      .populate('doctorId', 'name department specialization consultationFee roomNumber phone');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const isOwnerPatient =
      req.user.role === 'patient' &&
      appointment.patientId._id.toString() === req.patientProfile?._id?.toString();
    const isAssignedDoctor =
      req.user.role === 'doctor' &&
      appointment.doctorId._id.toString() === req.doctorProfile?._id?.toString();

    if (req.user.role !== 'admin' && !isOwnerPatient && !isAssignedDoctor) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this appointment.',
      });
    }

    const consultation = await Consultation.findOne({ appointmentId: appointment._id });

    res.json({
      success: true,
      data: {
        ...appointment.toObject(),
        consultation: consultation || null,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/appointments/:id/status
// @desc    Update appointment status (approve/reject/complete for Doctor/Admin; cancel for Patient/Admin)
// @access  Private
router.patch('/:id/status', protect, async (req, res, next) => {
  try {
    const { status, statusNote } = req.body;
    const validStatuses = ['pending', 'approved', 'rejected', 'completed', 'cancelled'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (req.user.role === 'patient') {
      if (appointment.patientId.toString() !== req.patientProfile?._id?.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You can only cancel your own appointments.',
        });
      }
      if (status !== 'cancelled') {
        return res.status(403).json({
          success: false,
          message: 'Patients can only cancel appointments.',
        });
      }
      if (['completed', 'cancelled', 'rejected'].includes(appointment.status)) {
        return res.status(400).json({
          success: false,
          message: `Cannot cancel an appointment that is already ${appointment.status}.`,
        });
      }
    } else if (req.user.role === 'doctor') {
      if (appointment.doctorId.toString() !== req.doctorProfile?._id?.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You can only update appointments assigned to you.',
        });
      }
      if (!['approved', 'rejected', 'completed'].includes(status)) {
        return res.status(403).json({
          success: false,
          message: 'Doctors can only approve, reject, or complete appointments.',
        });
      }
    }

    appointment.status = status;
    if (statusNote !== undefined) {
      appointment.statusNote = statusNote.trim();
    }
    await appointment.save();

    const populated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email phone gender dateOfBirth bloodGroup')
      .populate('doctorId', 'name department specialization consultationFee roomNumber');

    res.json({
      success: true,
      message: `Appointment marked as ${status}.`,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/appointments/:id
// @desc    Delete an appointment (Admin only)
// @access  Admin
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    await Consultation.deleteOne({ appointmentId: appointment._id });
    await appointment.deleteOne();

    res.json({
      success: true,
      message: 'Appointment deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
