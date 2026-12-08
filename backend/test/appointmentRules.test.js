import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateFee,
  canTransitionStatus,
  createAppointmentNumber,
} from '../src/utils/appointmentRules.js';

test('video appointments receive 20 percent off and round to whole currency units', () => {
  assert.equal(calculateFee(1000, 'video'), 800);
  assert.equal(calculateFee(999, 'video'), 799);
  assert.equal(calculateFee(1200, 'in-person'), 1200);
});

test('appointment status transitions only move to the next state', () => {
  assert.equal(canTransitionStatus('booked', 'checked-in'), true);
  assert.equal(canTransitionStatus('checked-in', 'in-consultation'), true);
  assert.equal(canTransitionStatus('in-consultation', 'completed'), true);
  assert.equal(canTransitionStatus('booked', 'completed'), false);
  assert.equal(canTransitionStatus('completed', 'checked-in'), false);
  assert.equal(canTransitionStatus('cancelled', 'booked'), false);
});

test('appointment numbers use the MS prefix, timestamp, and four random digits', () => {
  assert.equal(createAppointmentNumber(1723456789000, () => 0.4), 'MS17234567890004000');
});
