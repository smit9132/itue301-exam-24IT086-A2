import assert from 'node:assert/strict';
import test from 'node:test';
import mongoose from 'mongoose';
import { errorHandler } from '../src/middleware/errorHandler.js';
import User from '../src/models/User.js';

function createResponse() {
  return {
    statusCode: null,
    body: null,
    headersSent: false,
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

test('ValidationError returns a list of validation messages', () => {
  const error = new User({}).validateSync();
  const res = createResponse();

  errorHandler(error, {}, res, () => {});

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.message, 'Validation failed.');
  assert.ok(Array.isArray(res.body.errors));
  assert.ok(res.body.errors.length > 0);
  assert.ok(res.body.errors.every((message) => typeof message === 'string'));
});

test('duplicate key errors return a safe conflict response', () => {
  const error = Object.assign(new Error('sensitive database details'), {
    code: 11000,
  });
  const res = createResponse();

  errorHandler(error, {}, res, () => {});

  assert.equal(res.statusCode, 409);
  assert.equal(res.body.success, false);
  assert.doesNotMatch(JSON.stringify(res.body), /sensitive database details/);
});

test('CastError returns a safe bad-request response without the invalid value', () => {
  const error = new mongoose.Error.CastError(
    'ObjectId',
    'private-invalid-id',
    'appointmentId'
  );
  const res = createResponse();

  errorHandler(error, {}, res, () => {});

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.message, 'Invalid value for appointmentId.');
  assert.doesNotMatch(JSON.stringify(res.body), /private-invalid-id/);
});
