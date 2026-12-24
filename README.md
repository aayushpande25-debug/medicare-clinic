# MediCare – Mini Clinic Management System

A full-stack **MERN** web application for managing clinic doctors, patients, appointments, and digital consultations with role-based access control (**Admin**, **Doctor**, and **Patient**).

> **Note:** All prescription data in this project is strictly for educational / demonstration purposes.

---

## Key Features

### Module 01 – Authentication & Security
- Patient registration, login, and logout.
- JWT authentication with `Bearer` token verification.
- Password hashing using `bcryptjs`.
- Strict role-based authorization on backend APIs and protected React routes.
- Helmet headers, CORS configuration, and rate limiting on authentication endpoints.

### Module 02 – Doctor Management
- Admin can add, edit, activate/deactivate, or remove doctors (doctors with existing appointments are safely deactivated to preserve history).
- Public searchable and department-filterable doctor directory.
- Rich doctor profiles with department, specialization, qualification, experience, room number, consultation fees, and weekly availability.

### Module 03 – Patient Management
- Self-service patient registration and profile management (phone, DOB, gender, blood group, address, allergies, emergency contact).
- Authorized record viewing: Patients view their own records; Doctors view only assigned patients; Admins view all patients.

### Module 04 – Appointment Management
- Real-time available time-slot picker per doctor and date.
- **Duplicate booking prevention** enforced at both the API layer (`409 Conflict`) and the MongoDB layer via a **partial unique compound index** on `{ doctorId, appointmentDate, appointmentTime }` for active statuses (`pending`, `approved`, `completed`).
- Full status lifecycle: Patients can cancel; Doctors can approve/reject/complete; Admins can manage all appointments.

### Module 05 – Doctor Consultation
- Doctors view assigned appointments alongside relevant patient info (blood group, allergies, DOB).
- Record vitals, clinical notes, diagnosis, follow-up date, and structured demo prescriptions.
- Saving a consultation automatically marks the appointment as `completed`.

### Module 06 – Admin Dashboard
- Live clinic KPIs: total patients, total/active doctors, total appointments, pending, approved, completed, cancelled, and rejected counts.
- Department doctor breakdown chart and recent appointments table.

---

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, React Router v6, Axios, Lucide Icons |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Authentication | JSON Web Tokens (JWT) |
| Password Security | `bcryptjs` |
| API Testing | Postman Collection v2.1 |
| Version Control | Git & GitHub |

---

## MongoDB Collections

1. `users` — auth credentials, roles (`admin`, `doctor`, `patient`), active status
2. `doctors` — linked to `users`, department, specialization, fee, availability & slots
3. `patients` — linked to `users`, contact info, DOB, gender, blood group, allergies
4. `appointments` — `patientId`, `doctorId`, `appointmentDate`, `appointmentTime`, `reason`, `status` (with partial unique slot index)
5. `consultations` — `appointmentId`, `patientId`, `doctorId`, `consultationNotes`, `diagnosis`, `prescriptions` (demo), `vitals`, `followUpDate`

---

## Project Structure

```text
medicare-clinic/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js               # JWT protect & RBAC authorize
│   │   └── errorHandler.js       # Centralized API error handler
│   ├── models/
│   │   ├── User.js               # Collection: users
│   │   ├── Doctor.js             # Collection: doctors
│   │   ├── Patient.js            # Collection: patients
│   │   ├── Appointment.js        # Collection: appointments
│   │   └── Consultation.js       # Collection: consultations
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── patientRoutes.js
│   │   ├── appointmentRoutes.js
│   │   ├── consultationRoutes.js
│   │   └── adminRoutes.js
│   ├── utils/generateToken.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js                   # Sample clinic data seeder
│   └── server.js                 # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── components/           # Navbar, Footer, Modal, StatusBadge, ProtectedRoute, etc.
│   │   ├── context/              # AuthContext, ToastContext
│   │   ├── pages/                # Home, Auth, Doctors, Patient, Doctor & Admin dashboards
│   │   ├── utils/format.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── docs/
│   └── API_DOCS.md               # Complete REST API documentation
├── postman/
│   └── MediCare.postman_collection.json
├── screenshots/                  # Place application screenshots here
├── .gitignore
├── package.json                  # Root convenience scripts
└── README.md
```

---

## Installation & Local Setup

### Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a free **MongoDB Atlas** cluster URI

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/medicare-clinic.git
cd medicare-clinic
```

### 2. Install dependencies
```bash
npm run install:all
```

### 3. Configure environment variables

**Backend** (`backend/.env`):
```bash
cp backend/.env.example backend/.env
```
Edit `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/medicare_clinic
JWT_SECRET=your_super_secret_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

**Frontend** (`frontend/.env`, optional for local dev since Vite proxies `/api` to `http://localhost:5000`):
```bash
cp frontend/.env.example frontend/.env
```

### 4. Seed sample data
```bash
npm run seed
```

### 5. Run the application
Open two terminals:
```bash
# Terminal 1 – Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 – React Frontend (http://localhost:5173)
npm run dev:frontend
```

---

## Seeded Demo Credentials

After running `npm run seed`, all accounts share the password **`Password@123`**:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@medicare.com` | `Password@123` |
| **Doctor (Cardiology)** | `ananya.sharma@medicare.com` | `Password@123` |
| **Doctor (General Medicine)** | `rajesh.nair@medicare.com` | `Password@123` |
| **Patient** | `rohan.verma@example.com` | `Password@123` |
| **Patient** | `sneha.kapoor@example.com` | `Password@123` |

---

## API Documentation & Postman

- Detailed REST API docs: [`docs/API_DOCS.md`](docs/API_DOCS.md)
- Postman collection: [`postman/MediCare.postman_collection.json`](postman/MediCare.postman_collection.json)
  - Import the collection into Postman.
  - Run any **Login** request — the test script automatically saves `token` into the collection variable for all subsequent protected requests.

---

## Screenshots

Run the application locally and save screenshots into `screenshots/`, then uncomment/update the links below:

- `screenshots/01-home-page.png` — Landing Page
- `screenshots/02-doctor-directory.png` — Doctor Directory & Filters
- `screenshots/03-book-appointment.png` — Slot Selection & Booking
- `screenshots/04-patient-dashboard.png` — Patient Dashboard & Prescription View
- `screenshots/05-doctor-dashboard.png` — Doctor Consultation Workspace
- `screenshots/06-admin-dashboard.png` — Admin Analytics Dashboard

---

## Deployment Guide

1. **Database:** Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas), whitelist your IP (`0.0.0.0/0` for cloud hosts), and copy the connection string into `MONGO_URI`.
2. **Backend (Render / Railway):**
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Set env vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your deployed frontend URL), `NODE_ENV=production`.
3. **Frontend (Vercel / Netlify):**
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Set env var: `VITE_API_URL=https://<your-backend-url>/api`.

---

## License

MIT — Built for educational assignment submission.

## Demo Video Link

file:///C:/Users/AAyush/.gemini/antigravity/scratch/medicare-clinic/Recording%202026-12-24%20133126.mp4
