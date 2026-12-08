import mongoose from 'mongoose';
import { TIME_SLOTS, VISIT_TYPES } from '../models/Appointment.js';

export default function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const resolvedVisitType =
    visitType === undefined ? 'in-person' : visitType;
  const validDate =
    typeof date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(`${date}T00:00:00.000Z`)) &&
    new Date(`${date}T00:00:00.000Z`).toISOString().slice(0, 10) === date;

  if (
    !mongoose.isValidObjectId(doctorId) ||
    !validDate ||
    !TIME_SLOTS.includes(timeSlot) ||
    !VISIT_TYPES.includes(resolvedVisitType)
  ) {
    return res.status(400).json({
      success: false,
      message:
        'Provide a valid doctorId, date (YYYY-MM-DD), timeSlot, and visitType.',
    });
  }

  req.appointmentInput = {
    doctorId,
    date: new Date(`${date}T00:00:00.000Z`),
    timeSlot,
    visitType: resolvedVisitType,
  };
  return next();
}
