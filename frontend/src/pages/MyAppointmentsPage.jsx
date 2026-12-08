import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard.jsx';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [visitFilter, setVisitFilter] = useState('all');

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest('/appointments/my', { token })
      .then((data) => {
        if (active) {
          setAppointments(data.appointments);
          setError('');
        }
      })
      .catch((requestError) => {
        if (!active) {
          return;
        }
        if (requestError.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your appointments. Please try again.');
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const filteredAppointments = useMemo(
    () =>
      appointments.filter(
        (appointment) =>
          (statusFilter === 'all' || appointment.status === statusFilter) &&
          (visitFilter === 'all' || appointment.visitType === visitFilter)
      ),
    [appointments, statusFilter, visitFilter]
  );

  const cancelAppointment = useCallback(
    async (appointmentNo) => {
      const current = appointments.find(
        (appointment) => appointment.appointmentNo === appointmentNo
      );
      if (!current) {
        return;
      }

      try {
        const data = await apiRequest(
          `/appointments/${current._id}/cancel`,
          { method: 'PATCH', token }
        );
        setAppointments((items) =>
          items.map((item) =>
            item._id === data.appointment._id
              ? { ...item, ...data.appointment, doctorId: item.doctorId }
              : item
          )
        );
        setError('');
      } catch (requestError) {
        if (requestError.status === 401) {
          logout();
          navigate('/', { replace: true });
        } else {
          setError(requestError.message);
        }
      }
    },
    [appointments, token, logout, navigate]
  );

  return (
    <section className="content-layout">
      <div className="section-heading heading-with-action">
        <div>
          <p className="eyebrow">Patient portal</p>
          <h1>My appointments</h1>
          <p className="muted">Your upcoming and past clinic visits.</p>
        </div>
      </div>
      <div className="filter-bar panel">
        <label>
          Status
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter appointments by status"
          >
            <option value="all">All statuses</option>
            <option value="booked">Booked</option>
            <option value="checked-in">Checked in</option>
            <option value="in-consultation">In consultation</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        <label>
          Visit type
          <select
            value={visitFilter}
            onChange={(event) => setVisitFilter(event.target.value)}
            aria-label="Filter appointments by visit type"
          >
            <option value="all">All visit types</option>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </label>
      </div>
      {error && (
        <p className="inline-message" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p className="notice" role="status">
          Loading your appointments…
        </p>
      ) : filteredAppointments.length > 0 ? (
        <div className="appointment-grid">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctorId?.name || 'Doctor'}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={cancelAppointment}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state panel">
          <h2>No appointments found</h2>
          <p className="muted">
            {appointments.length
              ? 'Try changing your filters.'
              : 'Book your first clinic visit to see it here.'}
          </p>
        </div>
      )}
    </section>
  );
}
