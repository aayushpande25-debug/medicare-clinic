const express = require('express');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Consultation = require('../models/Consultation');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/admin/dashboard
// @desc    Get summary statistics and recent appointments for Admin Dashboard
// @access  Admin
router.get('/dashboard', protect, authorize('admin'), async (req, res, next) => {
  try {
    const [
      totalPatients,
      totalDoctors,
      activeDoctors,
      totalAppointments,
      pendingAppointments,
      approvedAppointments,
      completedAppointments,
      cancelledAppointments,
      rejectedAppointments,
      totalConsultations,
      recentAppointments,
    ] = await Promise.all([
      Patient.countDocuments(),
      Doctor.countDocuments(),
      Doctor.countDocuments({ isActive: true }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'pending' }),
      Appointment.countDocuments({ status: 'approved' }),
      Appointment.countDocuments({ status: 'completed' }),
      Appointment.countDocuments({ status: 'cancelled' }),
      Appointment.countDocuments({ status: 'rejected' }),
      Consultation.countDocuments(),
      Appointment.find()
        .populate('patientId', 'name email phone')
        .populate('doctorId', 'name department specialization')
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

    const departmentBreakdown = await Doctor.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalPatients,
          totalDoctors,
          activeDoctors,
          totalAppointments,
          pendingAppointments,
          approvedAppointments,
          completedAppointments,
          cancelledAppointments,
          rejectedAppointments,
          totalConsultations,
        },
        departmentBreakdown: departmentBreakdown.map((d) => ({
          department: d._id,
          count: d.count,
        })),
        recentAppointments,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
