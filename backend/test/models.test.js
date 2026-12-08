import assert from 'node:assert/strict';
import test from 'node:test';
import mongoose from 'mongoose';
import Appointment, {
  APPOINTMENT_STATUSES,
  TIME_SLOTS,
  VISIT_TYPES,
} from '../src/models/Appointment.js';
import Doctor from '../src/models/Doctor.js';
import User from '../src/models/User.js';

test('all models enable timestamps', () => {
  for (const Model of [User, Doctor, Appointment]) {
    assert.equal(Model.schema.options.timestamps, true);
  }
});

test('User schema normalizes email, hides password, and validates phone and role', () => {
  const user = new User({
    name: 'Test Patient',
    email: 'PATIENT@EXAMPLE.COM',
    password: 'password123',
    phone: '123456789',
  });

  assert.equal(user.email, 'patient@example.com');
  assert.equal(user.role, 'patient');
  assert.equal(User.schema.path('password').options.select, false);
  assert.equal(user.validateSync().errors.phone.kind, 'regexp');

  const invalidRole = new User({
    name: 'Test User',
    email: 'user@example.com',
    password: 'password123',
    role: 'nurse',
  });
  assert.equal(invalidRole.validateSync().errors.role.kind, 'enum');
});

test('Doctor schema defaults availability and enforces consultation fee bounds', () => {
  const doctor = new Doctor({
    name: 'Test Doctor',
    specialization: 'General Practice',
    consultationFee: 100,
  });
  assert.equal(doctor.isAvailable, true);
  assert.equal(doctor.validateSync(), undefined);

  const belowMinimum = new Doctor({
    name: 'Low Fee Doctor',
    specialization: 'General Practice',
    consultationFee: 99,
  });
  assert.equal(belowMinimum.validateSync().errors.consultationFee.kind, 'min');

  const aboveMaximum = new Doctor({
    name: 'High Fee Doctor',
    specialization: 'General Practice',
    consultationFee: 5001,
  });
  assert.equal(aboveMaximum.validateSync().errors.consultationFee.kind, 'max');
});

test('Appointment schema defaults visit type and status, validates fee, and defines required indexes', () => {
  const objectId = new mongoose.Types.ObjectId();
  const appointment = new Appointment({
    appointmentNo: 'MS-test-appointment',
    patientId: objectId,
    doctorId: objectId,
    date: new Date('2026-12-10T00:00:00.000Z'),
    timeSlot: '09:00',
    fee: 0,
  });

  assert.equal(appointment.visitType, 'in-person');
  assert.equal(appointment.status, 'booked');
  assert.equal(appointment.validateSync(), undefined);
  assert.deepEqual(TIME_SLOTS, [
    '09:00',
    '09:30',
    '10:00',
    '10:30',
    '11:00',
    '11:30',
    '12:00',
    '12:30',
  ]);
  assert.deepEqual(VISIT_TYPES, ['in-person', 'video']);
  assert.deepEqual(APPOINTMENT_STATUSES, [
    'booked',
    'checked-in',
    'in-consultation',
    'completed',
    'cancelled',
  ]);

  const indexes = Appointment.schema.indexes().map(([fields]) => fields);
  assert.ok(indexes.some((fields) => (
    fields.doctorId === 1 && fields.date === 1 && fields.timeSlot === 1
  )));
  assert.ok(indexes.some((fields) => (
    fields.patientId === 1 && fields.date === -1
  )));

  appointment.fee = -1;
  assert.equal(appointment.validateSync().errors.fee.kind, 'min');
});
