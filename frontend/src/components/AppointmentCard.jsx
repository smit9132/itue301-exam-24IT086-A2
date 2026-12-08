const STATUS_LABELS = {
  booked: 'Booked',
  'checked-in': 'Checked in',
  'in-consultation': 'In consultation',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Invalid date';
  }
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getUTCFullYear()}`;
}

function formatFee(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <div>
          <p className="eyebrow">{appointmentNo}</p>
          <h3>{doctorName}</h3>
        </div>
        <span className={`status-badge status-${status}`}>
          {STATUS_LABELS[status] || status}
        </span>
      </div>
      <div className="appointment-details">
        <span>
          <strong>Date</strong>
          {formatDate(date)}
        </span>
        <span>
          <strong>Time</strong>
          {timeSlot}
        </span>
        <span>
          <strong>Visit</strong>
          {visitType === 'video' ? 'VIDEO' : 'In-person'}
        </span>
        <span>
          <strong>Fee</strong>
          {formatFee(fee)}
        </span>
      </div>
      {status === 'booked' && (
        <button
          className="button button-danger"
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel appointment
        </button>
      )}
    </article>
  );
}
