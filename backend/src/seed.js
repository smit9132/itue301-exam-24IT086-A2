import './config/environment.js';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { connectDatabase } from './config/database.js';
import Doctor from './models/Doctor.js';
import User from './models/User.js';

const doctors = [
  {
    name: 'Dr. Asha Patel',
    specialization: 'Cardiology',
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: 'Dr. Rahul Mehta',
    specialization: 'Dermatology',
    consultationFee: 900,
    isAvailable: true,
  },
  {
    name: 'Dr. Neha Shah',
    specialization: 'Orthopedics',
    consultationFee: 1500,
    isAvailable: false,
  },
];

try {
  await connectDatabase();
  for (const doctor of doctors) {
    await Doctor.updateOne({ name: doctor.name }, { $set: doctor }, { upsert: true });
  }

  if (process.env.SEED_DOCTOR_EMAIL && process.env.SEED_DOCTOR_PASSWORD) {
    const password = await bcrypt.hash(process.env.SEED_DOCTOR_PASSWORD, 10);
    await User.updateOne(
      { email: process.env.SEED_DOCTOR_EMAIL.toLowerCase() },
      {
        $set: {
          name: 'MediSlot Demo Doctor',
          email: process.env.SEED_DOCTOR_EMAIL.toLowerCase(),
          password,
          role: 'doctor',
        },
      },
      { upsert: true, runValidators: true }
    );
  }

  console.log('[SEED] Doctor records are ready.');
} finally {
  await mongoose.disconnect();
}
