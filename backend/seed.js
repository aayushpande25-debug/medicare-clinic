require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Patient = require('./models/Patient');
const Appointment = require('./models/Appointment');
const Consultation = require('./models/Consultation');

const seedData = async () => {
  await connectDB();

  console.log('Clearing existing collections...');
  await Promise.all([
    Consultation.deleteMany({}),
    Appointment.deleteMany({}),
    Doctor.deleteMany({}),
    Patient.deleteMany({}),
    User.deleteMany({}),
  ]);

  console.log('Creating Admin account...');
  await User.create({
    name: 'Clinic Administrator',
    email: 'admin@medicare.com',
    password: 'Password@123',
    role: 'admin',
  });

  console.log('Creating Doctors...');
  const doctorsInput = [
    {
      name: 'Dr. Ananya Sharma',
      email: 'ananya.sharma@medicare.com',
      phone: '+91 98765 11001',
      department: 'Cardiology',
      specialization: 'Interventional Cardiologist',
      qualification: 'MBBS, MD, DM (Cardiology)',
      experienceYears: 12,
      consultationFee: 1200,
      roomNumber: 'Room 201',
      bio: 'Specializes in preventive cardiology, hypertension management, and non-invasive cardiac diagnostics with over a decade of clinical excellence.',
      availability: {
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        startTime: '09:00 AM',
        endTime: '05:00 PM',
        timeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '03:00 PM', '04:00 PM'],
      },
    },
    {
      name: 'Dr. Rajesh Nair',
      email: 'rajesh.nair@medicare.com',
      phone: '+91 98765 11002',
      department: 'General Medicine',
      specialization: 'Internal Medicine Physician',
      qualification: 'MBBS, MD (Internal Medicine)',
      experienceYears: 10,
      consultationFee: 700,
      roomNumber: 'Room 102',
      bio: 'Experienced primary care specialist focused on diabetes, thyroid disorders, seasonal illnesses, and comprehensive adult health checkups.',
      availability: {
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        startTime: '09:00 AM',
        endTime: '04:30 PM',
        timeSlots: ['09:00 AM', '09:30 AM', '10:00 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:30 PM', '04:00 PM'],
      },
    },
    {
      name: 'Dr. Priya Menon',
      email: 'priya.menon@medicare.com',
      phone: '+91 98765 11003',
      department: 'Pediatrics',
      specialization: 'Consultant Pediatrician',
      qualification: 'MBBS, MD (Pediatrics)',
      experienceYears: 8,
      consultationFee: 850,
      roomNumber: 'Room 105',
      bio: 'Dedicated to newborn care, childhood immunizations, developmental screenings, and family-centered pediatric medicine.',
      availability: {
        days: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat'],
        startTime: '09:30 AM',
        endTime: '04:30 PM',
        timeSlots: ['09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '02:00 PM', '02:30 PM', '03:00 PM', '04:00 PM'],
      },
    },
    {
      name: 'Dr. Vikram Patel',
      email: 'vikram.patel@medicare.com',
      phone: '+91 98765 11004',
      department: 'Orthopedics',
      specialization: 'Joint & Spine Specialist',
      qualification: 'MBBS, MS (Orthopedics)',
      experienceYears: 14,
      consultationFee: 1100,
      roomNumber: 'Room 204',
      bio: 'Treats sports injuries, arthritis, back pain, and fractures using evidence-based conservative therapy and minimally invasive procedures.',
      availability: {
        days: ['Tue', 'Wed', 'Thu', 'Fri'],
        startTime: '10:00 AM',
        endTime: '05:00 PM',
        timeSlots: ['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '03:00 PM', '03:30 PM', '04:30 PM'],
      },
    },
    {
      name: 'Dr. Meera Iyer',
      email: 'meera.iyer@medicare.com',
      phone: '+91 98765 11005',
      department: 'Dermatology',
      specialization: 'Clinical Dermatologist',
      qualification: 'MBBS, MD (Dermatology)',
      experienceYears: 7,
      consultationFee: 900,
      roomNumber: 'Room 108',
      bio: 'Provides tailored care for eczema, acne, hair disorders, skin allergies, and preventive dermatologic screenings.',
      availability: {
        days: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'],
        startTime: '10:00 AM',
        endTime: '04:00 PM',
        timeSlots: ['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:30 PM'],
      },
    },
    {
      name: 'Dr. Arjun Kulkarni',
      email: 'arjun.kulkarni@medicare.com',
      phone: '+91 98765 11006',
      department: 'Neurology',
      specialization: 'Consultant Neurologist',
      qualification: 'MBBS, MD, DM (Neurology)',
      experienceYears: 11,
      consultationFee: 1300,
      roomNumber: 'Room 302',
      bio: 'Specializes in migraine management, epilepsy, sleep disorders, and peripheral neuropathy diagnostics.',
      availability: {
        days: ['Mon', 'Wed', 'Fri'],
        startTime: '09:30 AM',
        endTime: '04:00 PM',
        timeSlots: ['09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:00 PM', '03:30 PM'],
      },
    },
  ];

  const doctors = [];
  for (const d of doctorsInput) {
    const user = await User.create({
      name: d.name,
      email: d.email,
      password: 'Password@123',
      role: 'doctor',
    });
    const doc = await Doctor.create({ userId: user._id, ...d });
    doctors.push(doc);
  }

  console.log('Creating Patients...');
  const patientsInput = [
    {
      name: 'Rohan Verma',
      email: 'rohan.verma@example.com',
      phone: '+91 98200 22001',
      dateOfBirth: '1992-04-15',
      gender: 'male',
      bloodGroup: 'O+',
      address: '42 MG Road, Indiranagar, Bengaluru',
      allergies: 'Penicillin',
      emergencyContact: { name: 'Sunita Verma', phone: '+91 98200 22099' },
    },
    {
      name: 'Sneha Kapoor',
      email: 'sneha.kapoor@example.com',
      phone: '+91 98200 22002',
      dateOfBirth: '1996-09-22',
      gender: 'female',
      bloodGroup: 'A+',
      address: '18 Bandra West, Mumbai',
      allergies: 'None',
      emergencyContact: { name: 'Amit Kapoor', phone: '+91 98200 22098' },
    },
    {
      name: 'Karthik Reddy',
      email: 'karthik.reddy@example.com',
      phone: '+91 98200 22003',
      dateOfBirth: '1985-11-08',
      gender: 'male',
      bloodGroup: 'B+',
      address: '7 Jubilee Hills, Hyderabad',
      allergies: 'Sulfa drugs',
      emergencyContact: { name: 'Lakshmi Reddy', phone: '+91 98200 22097' },
    },
    {
      name: 'Neha Joshi',
      email: 'neha.joshi@example.com',
      phone: '+91 98200 22004',
      dateOfBirth: '1990-02-14',
      gender: 'female',
      bloodGroup: 'AB+',
      address: '104 Koregaon Park, Pune',
      allergies: 'Dust mites',
      emergencyContact: { name: 'Prakash Joshi', phone: '+91 98200 22096' },
    },
  ];

  const patients = [];
  for (const p of patientsInput) {
    const user = await User.create({
      name: p.name,
      email: p.email,
      password: 'Password@123',
      role: 'patient',
    });
    const pat = await Patient.create({ userId: user._id, ...p });
    patients.push(pat);
  }

  console.log('Creating Appointments...');
  const appts = await Appointment.insertMany([
    {
      patientId: patients[0]._id,
      doctorId: doctors[1]._id,
      appointmentDate: '2026-12-18',
      appointmentTime: '10:00 AM',
      reason: 'Persistent mild fever and seasonal fatigue',
      status: 'completed',
    },
    {
      patientId: patients[1]._id,
      doctorId: doctors[0]._id,
      appointmentDate: '2026-12-19',
      appointmentTime: '11:00 AM',
      reason: 'Routine blood pressure and ECG review',
      status: 'completed',
    },
    {
      patientId: patients[2]._id,
      doctorId: doctors[3]._id,
      appointmentDate: '2026-12-20',
      appointmentTime: '02:00 PM',
      reason: 'Lower back stiffness after long commute',
      status: 'completed',
    },
    {
      patientId: patients[0]._id,
      doctorId: doctors[0]._id,
      appointmentDate: '2026-12-24',
      appointmentTime: '11:30 AM',
      reason: 'Follow-up cardiac wellness checkup',
      status: 'approved',
    },
    {
      patientId: patients[3]._id,
      doctorId: doctors[4]._id,
      appointmentDate: '2026-12-24',
      appointmentTime: '02:30 PM',
      reason: 'Skin rash and allergy consultation',
      status: 'approved',
    },
    {
      patientId: patients[1]._id,
      doctorId: doctors[2]._id,
      appointmentDate: '2026-12-25',
      appointmentTime: '10:30 AM',
      reason: 'Annual immunization schedule guidance',
      status: 'pending',
    },
    {
      patientId: patients[2]._id,
      doctorId: doctors[5]._id,
      appointmentDate: '2026-12-26',
      appointmentTime: '09:30 AM',
      reason: 'Recurring migraine headaches for two weeks',
      status: 'pending',
    },
    {
      patientId: patients[3]._id,
      doctorId: doctors[1]._id,
      appointmentDate: '2026-12-27',
      appointmentTime: '11:30 AM',
      reason: 'General Consultation',
      status: 'pending',
    },
    {
      patientId: patients[0]._id,
      doctorId: doctors[4]._id,
      appointmentDate: '2026-12-15',
      appointmentTime: '03:30 PM',
      reason: 'Dry skin concern',
      status: 'cancelled',
      statusNote: 'Rescheduled by patient',
    },
  ]);

  console.log('Creating Consultations...');
  await Consultation.insertMany([
    {
      appointmentId: appts[0]._id,
      patientId: patients[0]._id,
      doctorId: doctors[1]._id,
      consultationNotes:
        'Patient reports 3 days of low-grade fever, body aches, and mild cough. Chest clear on auscultation. Advised hydration and rest.',
      diagnosis: 'Acute Viral Upper Respiratory Infection',
      prescriptions: [
        { medicine: 'Paracetamol 500mg', dosage: '1 tablet twice daily', duration: '3 days', instructions: 'After meals if fever > 100°F' },
        { medicine: 'Vitamin C 500mg', dosage: '1 tablet daily', duration: '5 days', instructions: 'Morning after breakfast' },
      ],
      vitals: { bloodPressure: '118/76 mmHg', heartRate: '78 bpm', temperature: '99.4 °F', weight: '72 kg' },
      followUpDate: '2026-12-24',
      isDemoPrescription: true,
    },
    {
      appointmentId: appts[1]._id,
      patientId: patients[1]._id,
      doctorId: doctors[0]._id,
      consultationNotes:
        'Routine preventive screening. ECG normal sinus rhythm. Discussed regular aerobic exercise and reduced sodium intake.',
      diagnosis: 'Normal Cardiac Status / Preventive Checkup',
      prescriptions: [
        { medicine: 'Omega-3 Supplement', dosage: '1 capsule daily', duration: '30 days', instructions: 'With dinner (demo)' },
      ],
      vitals: { bloodPressure: '116/74 mmHg', heartRate: '72 bpm', temperature: '98.4 °F', weight: '58 kg' },
      followUpDate: '2027-06-19',
      isDemoPrescription: true,
    },
    {
      appointmentId: appts[2]._id,
      patientId: patients[2]._id,
      doctorId: doctors[3]._id,
      consultationNotes:
        'Mild paraspinal muscle tenderness in lumbar region. No neurological deficits. Recommended ergonomic adjustments and stretching.',
      diagnosis: 'Mechanical Low Back Strain',
      prescriptions: [
        { medicine: 'Topical Diclofenac Gel', dosage: 'Apply twice daily', duration: '7 days', instructions: 'Gentle massage on affected area' },
      ],
      vitals: { bloodPressure: '124/80 mmHg', heartRate: '76 bpm', temperature: '98.6 °F', weight: '79 kg' },
      followUpDate: '2027-01-03',
      isDemoPrescription: true,
    },
  ]);

  console.log('\nSeed completed successfully!');
  console.log('-------------------------------------------');
  console.log('Demo Login Credentials (all use Password@123):');
  console.log('  Admin   : admin@medicare.com');
  console.log('  Doctor  : ananya.sharma@medicare.com');
  console.log('  Doctor  : rajesh.nair@medicare.com');
  console.log('  Patient : rohan.verma@example.com');
  console.log('  Patient : sneha.kapoor@example.com');
  console.log('-------------------------------------------');

  await mongoose.connection.close();
};

seedData().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
