import appointmentEvents from '../events/appointmentEvents.js';

let registered = false;

export function registerReminderListener() {
  if (registered) {
    return;
  }

  registered = true;
  appointmentEvents.on('appointment-booked', (appointment) => {
    try {
      const startedAt = new Date().toISOString();
      console.log(`[REMINDER] start ${startedAt} ${appointment.appointmentNo}`);

      setTimeout(() => {
        try {
          console.log(
            `[REMINDER] done ${new Date().toISOString()} ${appointment.appointmentNo}`
          );
        } catch (error) {
          console.error('[REMINDER] failed', error.message);
        }
      }, 2000);
    } catch (error) {
      console.error('[REMINDER] failed', error.message);
    }
  });
}
