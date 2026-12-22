const express = require('express');
const jwt = require('jsonwebtoken');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

const isAdminRequest = (req) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded?.role === 'admin';
  } catch {
    return false;
  }
};

// @route   GET /api/doctors/departments
// @desc    Get unique list of active departments
// @access  Public
router.get('/departments', async (req, res, next) => {
  try {
    const departments = await Doctor.distinct('department', { isActive: true });
    res.json({
      success: true,
      data: departments.sort(),
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/doctors
// @desc    List doctors with optional search, department, and includeInactive filters
// @access  Public (includeInactive only respected for admin)
router.get('/', async (req, res, next) => {
  try {
    const { search, department, includeInactive } = req.query;
    const filter = {};

    if (!(includeInactive === 'true' && isAdminRequest(req))) {
      filter.isActive = true;
    }

    if (department && department !== 'all') {
      filter.department = new RegExp(`^${department.trim()}$`, 'i');
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { specialization: regex },
        { department: regex },
      ];
    }

    const doctors = await Doctor.find(filter).sort({ department: 1, name: 1 });
    res.json({
      success: true,
      count: doctors.length,
      data: doctors,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/doctors/:id/available-slots?date=YYYY-MM-DD
// @desc    Get available & booked time slots for a doctor on a specific date
// @access  Public
router.get('/:id/available-slots', async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid date query parameter (YYYY-MM-DD).',
      });
    }

    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    const bookedAppointments = await Appointment.find({
      doctorId: doctor._id,
      appointmentDate: date,
      status: { $in: ['pending', 'approved', 'completed'] },
    }).select('appointmentTime');

    const bookedSet = new Set(bookedAppointments.map((a) => a.appointmentTime));
    const allSlots = doctor.availability?.timeSlots?.length
      ? doctor.availability.timeSlots
      : Doctor.DEFAULT_TIME_SLOTS;

    const slots = allSlots.map((time) => ({
      time,
      available: !bookedSet.has(time),
    }));

    // Determine day of week (UTC-safe parse)
    const [year, month, day] = date.split('-').map(Number);
    const dayName = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
      weekday: 'short',
      timeZone: 'UTC',
    });
    const isWorkingDay = doctor.availability?.days?.includes(dayName) ?? true;

    res.json({
      success: true,
      data: {
        doctorId: doctor._id,
        date,
        dayName,
        isWorkingDay,
        isActive: doctor.isActive,
        slots,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/doctors/:id
// @desc    Get single doctor profile
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }
    res.json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/doctors
// @desc    Add a new doctor (creates both User and Doctor records)
// @access  Admin
router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      department,
      specialization,
      qualification,
      experienceYears,
      consultationFee,
      bio,
      roomNumber,
      availability,
    } = req.body;

    if (!name || !email || !password || !phone || !department || !specialization || consultationFee === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, password, phone, department, specialization, and consultation fee are required.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'doctor',
    });

    const doctor = await Doctor.create({
      userId: user._id,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      department: department.trim(),
      specialization: specialization.trim(),
      qualification: qualification || 'MBBS, MD',
      experienceYears: Number(experienceYears) || 0,
      consultationFee: Number(consultationFee),
      bio: bio || '',
      roomNumber: roomNumber || 'Room 101',
      availability: {
        days: availability?.days?.length ? availability.days : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        startTime: availability?.startTime || '09:00 AM',
        endTime: availability?.endTime || '05:00 PM',
        timeSlots: availability?.timeSlots?.length ? availability.timeSlots : Doctor.DEFAULT_TIME_SLOTS,
      },
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: 'Doctor added successfully.',
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/doctors/:id
// @desc    Update doctor profile information
// @access  Admin
router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    const allowedFields = [
      'name',
      'phone',
      'department',
      'specialization',
      'qualification',
      'experienceYears',
      'consultationFee',
      'bio',
      'roomNumber',
      'availability',
      'isActive',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        doctor[field] = req.body[field];
      }
    }

    await doctor.save();

    // Keep linked User name & active status in sync
    const userUpdates = {};
    if (req.body.name !== undefined) userUpdates.name = req.body.name;
    if (req.body.isActive !== undefined) userUpdates.isActive = req.body.isActive;
    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(doctor.userId, userUpdates);
    }

    res.json({
      success: true,
      message: 'Doctor profile updated successfully.',
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/doctors/:id/status
// @desc    Activate or deactivate a doctor
// @access  Admin
router.patch('/:id/status', protect, authorize('admin'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    const nextStatus = typeof req.body.isActive === 'boolean' ? req.body.isActive : !doctor.isActive;
    doctor.isActive = nextStatus;
    await doctor.save();
    await User.findByIdAndUpdate(doctor.userId, { isActive: nextStatus });

    res.json({
      success: true,
      message: `Doctor ${nextStatus ? 'activated' : 'deactivated'} successfully.`,
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/doctors/:id
// @desc    Delete doctor permanently (or deactivate if appointments exist and ?force=true not passed)
// @access  Admin
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    const linkedAppointments = await Appointment.countDocuments({ doctorId: doctor._id });
    if (linkedAppointments > 0 && req.query.force !== 'true') {
      doctor.isActive = false;
      await doctor.save();
      await User.findByIdAndUpdate(doctor.userId, { isActive: false });
      return res.json({
        success: true,
        deactivated: true,
        message: `Doctor has ${linkedAppointments} appointment(s) on record and was deactivated instead of deleted to preserve history.`,
        data: doctor,
      });
    }

    await User.findByIdAndDelete(doctor.userId);
    await doctor.deleteOne();

    res.json({
      success: true,
      deactivated: false,
      message: 'Doctor deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
