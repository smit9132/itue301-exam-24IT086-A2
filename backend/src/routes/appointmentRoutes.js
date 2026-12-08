import { Router } from 'express';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import authGuard from '../middleware/authGuard.js';
import authorize from '../middleware/authorize.js';
import validateAppointment from '../middleware/validateAppointment.js';
import appointmentEvents from '../events/appointmentEvents.js';
import {
  calculateFee,
  canTransitionStatus,
  createAppointmentNumber,
} from '../utils/appointmentRules.js';

const router = Router();
const validStatuses = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  async (req, res) => {
    const { doctorId, date, timeSlot, visitType } = req.appointmentInput;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'The selected doctor does not exist or is unavailable.',
      });
    }

    const occupied = await Appointment.exists({
      doctorId,
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    });
    if (occupied) {
      return res.status(409).json({
        success: false,
        message: 'This doctor already has an appointment at that date and time.',
      });
    }

    const appointment = await Appointment.create({
      appointmentNo: createAppointmentNumber(),
      patientId: req.user.id,
      doctorId,
      date,
      timeSlot,
      visitType,
      fee: calculateFee(doctor.consultationFee, visitType),
    });

    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({
      success: true,
      appointment,
    });
  }
);

router.get('/my', authGuard, authorize('patient'), async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1, createdAt: -1 })
    .populate('doctorId', 'name specialization')
    .lean();

  return res.json({ success: true, appointments });
});

router.patch('/:id/cancel', authGuard, authorize('patient'), async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found.',
    });
  }
  if (appointment.patientId.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only cancel your own appointments.',
    });
  }
  if (appointment.status !== 'booked') {
    return res.status(400).json({
      success: false,
      message: 'Only booked appointments can be cancelled.',
    });
  }

  appointment.status = 'cancelled';
  await appointment.save();
  return res.json({ success: true, appointment });
});

router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor'),
  async (req, res) => {
    const { status } = req.body;
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Provide a valid appointment status.',
      });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }
    if (!canTransitionStatus(appointment.status, status)) {
      return res.status(400).json({
        success: false,
        message: 'Appointment status must move one step forward.',
      });
    }

    appointment.status = status;
    await appointment.save();
    return res.json({ success: true, appointment });
  }
);

export default router;
