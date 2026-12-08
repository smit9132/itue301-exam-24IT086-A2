import assert from 'node:assert/strict';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import authGuard from '../src/middleware/authGuard.js';

const secret = 'auth-guard-test-secret';
process.env.JWT_SECRET = secret;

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

test('authGuard exposes only the verified id and role claims', () => {
  const token = jwt.sign(
    { id: 'patient-123', role: 'patient', customClaim: 'not forwarded' },
    secret,
    { expiresIn: '1h' }
  );
  const req = { get: () => `Bearer ${token}` };
  const res = createResponse();
  let nextCalled = false;

  authGuard(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.deepEqual(req.user, { id: 'patient-123', role: 'patient' });
});

test('authGuard rejects a verified token without required user claims', () => {
  const token = jwt.sign({ role: 'patient' }, secret, { expiresIn: '1h' });
  const req = { get: () => `Bearer ${token}` };
  const res = createResponse();
  let nextCalled = false;

  authGuard(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, {
    success: false,
    message: 'The token is invalid or expired.',
  });
});
