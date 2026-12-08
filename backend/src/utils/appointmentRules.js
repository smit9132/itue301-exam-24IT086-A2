export function calculateFee(consultationFee, visitType) {
  return visitType === 'video'
    ? Math.round(consultationFee * 0.8)
    : consultationFee;
}

export function canTransitionStatus(currentStatus, nextStatus) {
  const nextByStatus = {
    booked: 'checked-in',
    'checked-in': 'in-consultation',
    'in-consultation': 'completed',
  };

  return nextByStatus[currentStatus] === nextStatus;
}

export function createAppointmentNumber(now = Date.now(), random = Math.random) {
  const digits = Math.floor(random() * 10000)
    .toString()
    .padStart(4, '0');
  return `MS${now}${digits}`;
}
