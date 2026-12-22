import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MapPin, Clock, Award, Stethoscope } from 'lucide-react';
import api from '../api/axios';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency, getInitials } from '../utils/format';

const DoctorsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDept = searchParams.get('department') || 'all';

  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [department, setDepartment] = useState(initialDept);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (department && department !== 'all') params.department = department;
      if (search.trim()) params.search = search.trim();
      const { data } = await api.get('/doctors', { params });
      setDoctors(data.data);
    } catch {
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  }, [department, search]);

  useEffect(() => {
    api
      .get('/doctors/departments')
      .then((res) => setDepartments(res.data.data))
      .catch(() => setDepartments([]));
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchDoctors, 200);
    return () => clearTimeout(timer);
  }, [fetchDoctors]);

  const handleDepartmentChange = (value) => {
    setDepartment(value);
    if (value === 'all') {
      searchParams.delete('department');
    } else {
      searchParams.set('department', value);
    }
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Doctor Directory</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Find & book a specialist</h1>
        <p className="mt-2 text-sm text-slate-500">
          View doctor qualifications, availability schedules, consultation fees, and book an open time slot.
        </p>
      </div>

      {/* Filters */}
      <div className="card mb-8 flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            className="input-field pl-10"
            placeholder="Search by doctor name, department, or specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-field sm:w-56"
          value={department}
          onChange={(e) => handleDepartmentChange(e.target.value)}
        >
          <option value="all">All Departments</option>
          {departments.map((dept) => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading doctors..." />
      ) : doctors.length === 0 ? (
        <div className="card py-16 text-center">
          <Stethoscope className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-slate-800">No doctors found</h3>
          <p className="mt-1 text-sm text-slate-500">Try adjusting your search or department filter.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doc) => (
            <div key={doc._id} className="card flex flex-col p-6 transition hover:shadow-md">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-teal-700 text-lg font-bold text-white shadow-sm">
                  {getInitials(doc.name)}
                </div>
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                    {doc.department}
                  </span>
                  <h2 className="mt-1 truncate text-lg font-bold text-slate-900">{doc.name}</h2>
                  <p className="text-xs font-medium text-slate-500">{doc.specialization}</p>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-brand-600" />
                  <span>{doc.qualification} • {doc.experienceYears} yrs exp.</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-brand-600" />
                  <span>{doc.availability?.days?.join(', ')} ({doc.availability?.startTime} – {doc.availability?.endTime})</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-brand-600" />
                  <span>{doc.roomNumber || 'Main Clinic Building'}</span>
                </p>
              </div>

              <div className="mt-auto pt-5">
                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Fee</p>
                  <p className="text-lg font-extrabold text-slate-900">{formatCurrency(doc.consultationFee)}</p>
                </div>
                <Link to={`/doctors/${doc._id}`} className="btn-primary">
                  View & Book
                </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorsPage;
