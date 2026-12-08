import './src/config/environment.js';
import app from './src/app.js';
import { connectDatabase } from './src/config/database.js';
import { registerReminderListener } from './src/listeners/reminderListener.js';

const port = Number(process.env.PORT) || 5000;

try {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required.');
  }
  await connectDatabase();
  registerReminderListener();
  app.listen(port, () => {
    console.log(`[SERVER] MediSlot API listening on port ${port}`);
  });
} catch (error) {
  console.error('[SERVER] Startup failed:', error.message);
  process.exitCode = 1;
}
