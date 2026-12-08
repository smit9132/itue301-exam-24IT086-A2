import assert from 'node:assert/strict';
import test from 'node:test';
import mongoose from 'mongoose';
import validateAppointment from '../src/middleware/validateAppointment.js';

function createResponse() {
  return {
    statusCode: null,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test('appointment validation defaults an omitted visit type to in-person', () => {
  const req = {
    body: {
      doctorId: new mongoose.Types.ObjectId().toString(),
      date: '2026-12-10',
      timeSlot: '09:00',
    },
  };
  const res = createResponse();
  let nextCalled = false;

  validateAppointment(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.appointmentInput.visitType, 'in-person');
});
