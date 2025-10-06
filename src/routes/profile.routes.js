import { Router } from 'express';
import auth from '../middlewares/auth.js';
import {
  getMe,
  updateMe,
  getRiderProfile,
  getDriverProfile,
  getAdminProfile,
  updateDriverProfile,
  updateRiderProfile,
  createDriverProfile,
  createRiderProfile
} from '../controllers/profile.controller.js';

const router = Router();

// مسارات خاصة بالمستخدم الحالي
router.get('/me', auth(), getMe);
router.put('/me', auth(), updateMe);

// إنشاء البروفايل (يقوم به المستخدم نفسه)
router.post('/driver', auth(['driver']), createDriverProfile);
router.post('/rider', auth(['rider']), createRiderProfile);

// مسارات خاصة بالأدمن فقط
router.get('/riders/:id', auth(['admin']), getRiderProfile);
router.get('/drivers/:id', auth(['admin']), getDriverProfile);
router.get('/admins/:id', auth(['admin']), getAdminProfile);
router.put('/drivers/:id', auth(['admin']), updateDriverProfile);
router.put('/riders/:id', auth(['admin']), updateRiderProfile);

export default router;
