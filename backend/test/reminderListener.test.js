import assert from 'node:assert/strict';
import test from 'node:test';
import appointmentEvents from '../src/events/appointmentEvents.js';
import { registerReminderListener } from '../src/listeners/reminderListener.js';

test('reminder listener registers once and catches listener errors', async () => {
  const initialCount = appointmentEvents.listenerCount('appointment-booked');
  const originalLog = console.log;
  const originalError = console.error;
  const loggedErrors = [];

  console.log = (message) => {
    if (String(message).startsWith('[REMINDER] start')) {
      throw new Error('simulated reminder failure');
    }
    originalLog(message);
  };
  console.error = (...args) => {
    loggedErrors.push(args);
  };

  try {
    registerReminderListener();
    registerReminderListener();
    assert.equal(
      appointmentEvents.listenerCount('appointment-booked'),
      initialCount + 1
    );

    assert.doesNotThrow(() => {
      appointmentEvents.emit('appointment-booked', {
        appointmentNo: 'MS-test',
      });
    });
    await new Promise((resolve) => setImmediate(resolve));

    assert.equal(loggedErrors.length, 1);
    assert.deepEqual(loggedErrors[0], [
      '[REMINDER] failed',
      'simulated reminder failure',
    ]);
  } finally {
    console.log = originalLog;
    console.error = originalError;
  }
});
