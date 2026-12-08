import appointmentEvents from '../events/appointmentEvents.js';

let registered = false;

async function sendReminder(appointment) {
  console.log(
    `[REMINDER] start ${new Date().toISOString()} ${appointment.appointmentNo}`
  );
  await new Promise((resolve) => setTimeout(resolve, 2000));
  console.log(
    `[REMINDER] done ${new Date().toISOString()} ${appointment.appointmentNo}`
  );
}

export function registerReminderListener() {
  if (registered) {
    return;
  }

  registered = true;
  appointmentEvents.on('appointment-booked', (appointment) => {
    void sendReminder(appointment).catch((error) => {
      console.error(
        '[REMINDER] failed',
        error instanceof Error ? error.message : error
      );
    });
  });
}
