import { Router } from 'express';

// الأساسيات
import authRoutes from './auth.routes.js';
import countryRoutes from './country.routes.js';
import profileRoutes from './profile.routes.js';

// الإضافات (M1-P6)
import rideRoutes from './ride.routes.js';
import offerRoutes from './offer.routes.js';

// لوحة الإدارة (Admin API)
import adminRoutes from './admin.routes.js';

const router = Router();

// -----------------------------
// الترتيب المنطقي للـ routes
// -----------------------------

// مصادقة OTP و JWT
router.use('/auth', authRoutes);

// الدول والإعدادات العامة
router.use('/countries', countryRoutes);

// ملفات المستخدمين (راكب، سائق، أدمن)
router.use('/profiles', profileRoutes);

// إدارة الرحلات والعروض
router.use('/rides', rideRoutes);
router.use('/offers', offerRoutes);

// صلاحيات المشرفين (إضافة/تحديث المستخدمين)
router.use('/admin', adminRoutes);

// نقطة فحص عامة
router.get('/', (_, res) => {
  res.json({ ok: true, service: 'InDrive.me API', version: '1.0.0' });
});

export default router;
