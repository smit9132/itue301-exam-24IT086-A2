import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({
    doctorId: '',
    date: localDateString(new Date()),
    timeSlot: TIME_SLOTS[0],
    visitType: 'in-person',
  });
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest('/doctors')
      .then((data) => {
        if (active) {
          setDoctors(data.doctors);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoadingDoctors(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const selectedDoctor = doctors.find((doctor) => doctor._id === form.doctorId);
  const payableFee = selectedDoctor
    ? form.visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError('');
    setResult(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setResult(null);
    setSubmitting(true);
    try {
      const data = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: JSON.stringify(form),
      });
      setResult(data.appointment);
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate('/', { replace: true });
      } else {
        setError(requestError.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="content-layout">
      <div className="section-heading">
        <p className="eyebrow">Patient portal</p>
        <h1>Book an appointment</h1>
        <p className="muted">
          Choose a doctor and a convenient slot. Video visits receive 20% off.
        </p>
      </div>
      <div className="panel booking-panel">
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Doctor
            <select
              name="doctorId"
              value={form.doctorId}
              onChange={updateField}
              required
              disabled={loadingDoctors}
            >
              <option value="">
                {loadingDoctors ? 'Loading doctors…' : 'Select a doctor'}
              </option>
              {doctors.map((doctor) => (
                <option
                  key={doctor._id}
                  value={doctor._id}
                  disabled={!doctor.isAvailable}
                >
                  {doctor.name} · {doctor.specialization}
                  {!doctor.isAvailable ? ' (unavailable)' : ''}
                </option>
              ))}
            </select>
          </label>
          <div className="form-row">
            <label>
              Date
              <input
                name="date"
                type="date"
                value={form.date}
                onChange={updateField}
                min={localDateString(new Date())}
                required
              />
            </label>
            <label>
              Time slot
              <select
                name="timeSlot"
                value={form.timeSlot}
                onChange={updateField}
                required
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <fieldset className="visit-options">
            <legend>Visit type</legend>
            <label className="radio-option">
              <input
                type="radio"
                name="visitType"
                value="in-person"
                checked={form.visitType === 'in-person'}
                onChange={updateField}
              />
              In-person
            </label>
            <label className="radio-option">
              <input
                type="radio"
                name="visitType"
                value="video"
                checked={form.visitType === 'video'}
                onChange={updateField}
              />
              Video
            </label>
          </fieldset>
          <div className="fee-summary">
            <span>Payable fee</span>
            <strong>₹{payableFee.toLocaleString('en-IN')}</strong>
          </div>
          {error && (
            <p className="inline-message" role="alert">
              {error}
            </p>
          )}
          {result && (
            <div className="success-message" role="status">
              Appointment booked: <strong>{result.appointmentNo}</strong>
              <Link to="/my-appointments">View my appointments</Link>
            </div>
          )}
          <button
            className="button button-primary full-width"
            disabled={submitting || loadingDoctors || !selectedDoctor}
          >
            {submitting ? 'Booking…' : 'Confirm appointment'}
          </button>
        </form>
      </div>
    </section>
  );
}
