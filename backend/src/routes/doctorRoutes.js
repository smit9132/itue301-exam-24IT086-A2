import { Router } from 'express';
import NodeCache from 'node-cache';
import Doctor from '../models/Doctor.js';
import authGuard from '../middleware/authGuard.js';
import authorize from '../middleware/authorize.js';

const router = Router();
export const doctorCache = new NodeCache({ stdTTL: 60, checkperiod: 120 });
const DOCTORS_CACHE_KEY = 'doctors:all';

router.get('/', async (req, res) => {
  const cachedDoctors = doctorCache.get(DOCTORS_CACHE_KEY);
  if (cachedDoctors) {
    res.set('X-Cache', 'HIT');
    return res.json({ success: true, doctors: cachedDoctors });
  }

  const doctors = await Doctor.find()
    .select('name specialization consultationFee isAvailable')
    .sort({ name: 1 })
    .lean();
  doctorCache.set(DOCTORS_CACHE_KEY, doctors);
  res.set('X-Cache', 'MISS');
  return res.json({ success: true, doctors });
});

router.patch('/:id', authGuard, authorize('doctor'), async (req, res) => {
  const allowedFields = ['name', 'specialization', 'consultationFee', 'isAvailable'];
  const updates = Object.fromEntries(
    Object.entries(req.body).filter(([field]) => allowedFields.includes(field))
  );

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Provide at least one editable doctor field.',
    });
  }

  const doctor = await Doctor.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor not found.',
    });
  }

  doctorCache.del(DOCTORS_CACHE_KEY);
  return res.json({ success: true, doctor });
});

export default router;
