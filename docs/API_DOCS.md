# MediCare REST API Documentation

**Base URL (Local):** `http://localhost:5000/api`  
**Content-Type:** `application/json`  
**Authentication:** Bearer JWT token in header:
```http
Authorization: Bearer <your_jwt_token>
```

---

## Response Format

All endpoints return a consistent JSON structure:

```json
{
  "success": true,
  "message": "Optional human-readable status message",
  "data": {}
}
```

Error responses:
```json
{
  "success": false,
  "message": "Description of the error"
}
```

| Status Code | Meaning |
|-------------|---------|
| `200` | OK |
| `201` | Resource Created |
| `400` | Validation / Bad Request |
| `401` | Missing, Invalid, or Expired JWT |
| `403` | Forbidden (Insufficient Role / Not Owner) |
| `404` | Resource Not Found |
| `409` | Conflict (Duplicate Email / Duplicate Time Slot) |
| `500` | Internal Server Error |

---

## 1. Health Check

### `GET /health`
- **Access:** Public
- **Response:**
```json
{
  "success": true,
  "service": "MediCare Clinic Management API",
  "status": "healthy",
  "timestamp": "2026-12-22T10:30:00.000Z"
}
```

---

## 2. Authentication (`/api/auth`)

### `POST /auth/register`
Register a new **patient** account. Creates records in both `users` and `patients` collections.
- **Access:** Public
- **Body:**
```json
{
  "name": "Aarav Mehta",
  "email": "aarav.mehta@example.com",
  "password": "Password@123",
  "phone": "+91 98200 12345",
  "dateOfBirth": "1995-07-12",
  "gender": "male",
  "bloodGroup": "O+",
  "address": "12 Park Street, Kolkata"
}
```
- **Response (`201`):** Returns `token`, `user`, and `profile`.

### `POST /auth/login`
Authenticate an Admin, Doctor, or Patient.
- **Access:** Public
- **Body:**
```json
{
  "email": "rohan.verma@example.com",
  "password": "Password@123"
}
```
- **Response (`200`):** Returns `token`, `user`, and `profile`.

### `GET /auth/me`
Get the currently authenticated user and linked profile.
- **Access:** Private (Any authenticated role)

### `POST /auth/logout`
Acknowledge stateless JWT logout.
- **Access:** Private

---

## 3. Doctors (`/api/doctors`)

### `GET /doctors`
List active doctors. Supports optional query params:
- `search` — matches name, specialization, or department
- `department` — exact department name (case-insensitive)
- `includeInactive=true` — only respected when called with a valid **Admin** JWT
- **Access:** Public

### `GET /doctors/departments`
List unique active clinic departments.
- **Access:** Public

### `GET /doctors/:id`
Get full profile of a single doctor.
- **Access:** Public

### `GET /doctors/:id/available-slots?date=YYYY-MM-DD`
Check real-time availability of every time slot for a doctor on a date. Slots booked with status `pending`, `approved`, or `completed` return `available: false`.
- **Access:** Public
- **Response (`200`):**
```json
{
  "success": true,
  "data": {
    "doctorId": "DOCTOR_OBJECT_ID",
    "date": "2026-12-25",
    "dayName": "Fri",
    "isWorkingDay": true,
    "isActive": true,
    "slots": [
      { "time": "09:00 AM", "available": true },
      { "time": "11:30 AM", "available": false }
    ]
  }
}
```

### `POST /doctors`
Add a new doctor (creates both `User` with role `doctor` and `Doctor` profile).
- **Access:** Admin
- **Body:**
```json
{
  "name": "Dr. Kavita Rao",
  "email": "kavita.rao@medicare.com",
  "password": "Password@123",
  "phone": "+91 98765 99999",
  "department": "ENT",
  "specialization": "ENT Specialist",
  "qualification": "MBBS, MS (ENT)",
  "experienceYears": 9,
  "consultationFee": 950,
  "roomNumber": "Room 110",
  "availability": {
    "days": ["Mon", "Tue", "Wed", "Thu", "Fri"],
    "startTime": "09:30 AM",
    "endTime": "04:30 PM"
  }
}
```

### `PUT /doctors/:id`
Update doctor details, fee, room, bio, or availability.
- **Access:** Admin

### `PATCH /doctors/:id/status`
Activate or deactivate a doctor.
- **Access:** Admin
- **Body:** `{ "isActive": false }`

### `DELETE /doctors/:id`
Delete a doctor. If the doctor has linked appointments, the API **deactivates** the doctor instead to preserve history unless `?force=true` is supplied.
- **Access:** Admin

---

## 4. Patients (`/api/patients`)

### `GET /patients/me`
Get logged-in patient's profile.
- **Access:** Patient

### `PUT /patients/me`
Update logged-in patient's profile (phone, DOB, gender, blood group, address, allergies, emergency contact).
- **Access:** Patient

### `GET /patients`
List patients. Supports `?search=`.
- **Admin:** sees all registered patients.
- **Doctor:** sees only patients with appointments assigned to them.
- **Access:** Admin, Doctor

### `GET /patients/:id`
View a patient's profile, appointment history, and consultation records.
- **Access:** Admin, assigned Doctor, or owning Patient

---

## 5. Appointments (`/api/appointments`)

### `POST /appointments`
Book a new appointment. Prevents duplicate active bookings (`pending`, `approved`, `completed`) for the same `doctorId + appointmentDate + appointmentTime` via **both** an application-level check and a **MongoDB partial unique compound index**.
- **Access:** Patient, Admin
- **Body:**
```json
{
  "doctorId": "DOCTOR_OBJECT_ID",
  "appointmentDate": "2026-12-25",
  "appointmentTime": "11:30 AM",
  "reason": "General Consultation"
}
```
*(Admin must also pass `patientId`.)*
- **Duplicate Booking Response (`409`):**
```json
{
  "success": false,
  "message": "Dr. Ananya Sharma is already booked on 2026-12-25 at 11:30 AM. Please choose another slot."
}
```

### `GET /appointments`
List appointments scoped by role. Supports `?status=` and `?date=YYYY-MM-DD`.
- **Patient:** own appointments
- **Doctor:** assigned appointments
- **Admin:** all appointments
- **Access:** Private

### `GET /appointments/:id`
Get single appointment details with linked consultation (if any).
- **Access:** Admin, assigned Doctor, or owning Patient

### `PATCH /appointments/:id/status`
Update appointment status:
- **Patient:** can only set `cancelled` on own `pending`/`approved` appointments
- **Doctor:** can set `approved`, `rejected`, or `completed` on assigned appointments
- **Admin:** can set any valid status (`pending`, `approved`, `rejected`, `completed`, `cancelled`)
- **Body:**
```json
{
  "status": "approved",
  "statusNote": "Confirmed for morning slot"
}
```

### `DELETE /appointments/:id`
Delete an appointment and its linked consultation.
- **Access:** Admin

---

## 6. Consultations (`/api/consultations`)

### `POST /consultations`
Create or update consultation details for an appointment. Automatically updates the appointment status to `completed`.
- **Access:** Doctor (assigned), Admin
- **Body:**
```json
{
  "appointmentId": "APPOINTMENT_OBJECT_ID",
  "consultationNotes": "Mild sore throat and fever for 2 days. Advised rest and fluids.",
  "diagnosis": "Acute Viral Pharyngitis",
  "vitals": {
    "bloodPressure": "120/78 mmHg",
    "heartRate": "76 bpm",
    "temperature": "99.2 °F",
    "weight": "70 kg"
  },
  "prescriptions": [
    {
      "medicine": "Paracetamol 500mg",
      "dosage": "1 tablet twice daily",
      "duration": "3 days",
      "instructions": "After food (demo only)"
    }
  ],
  "followUpDate": "2027-01-02"
}
```

### `GET /consultations`
List consultations scoped by role.
- **Access:** Private

### `GET /consultations/appointment/:appointmentId`
Get consultation record for a specific appointment.
- **Access:** Admin, assigned Doctor, or owning Patient

### `GET /consultations/patient/:patientId`
Get full consultation history for a patient.
- **Access:** Admin, assigned Doctor, or owning Patient

---

## 7. Admin Dashboard (`/api/admin`)

### `GET /admin/dashboard`
Get clinic-wide KPIs (`totalPatients`, `totalDoctors`, `activeDoctors`, `totalAppointments`, `pendingAppointments`, `approvedAppointments`, `completedAppointments`, `cancelledAppointments`, `rejectedAppointments`, `totalConsultations`), department breakdown, and the 8 most recent appointments.
- **Access:** Admin
