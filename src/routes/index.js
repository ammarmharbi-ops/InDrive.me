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

/**
 * ترتيب منطقي للـ routes الأساسية
 */
router.use('/auth', authRoutes);
router.use('/countries', countryRoutes);
router.use('/profiles', profileRoutes);

// إدارة الرحلات والعروض (المسارات الأصلية)
router.use('/rides', rideRoutes);
router.use('/offers', offerRoutes);

// ✅ Aliases مريحة وواضحة
// 1) وفر مسارًا صريحًا لإنشاء/استعراض طلبات الرحلات
router.use('/ride-requests', rideRoutes);

// 2) دعم المسارات “القديمة/المكتشفة” عبر تحويلات 307 (تحافظ على نفس الـ method/body)

// POST /api/v1/  →  POST /api/v1/ride-requests
router.post('/', (req, res) => {
  res.redirect(307, `${req.baseUrl}/ride-requests`);
});

// GET /api/v1/open?lat=&lng=  →  GET /api/v1/ride-requests/open?lat=&lng=
router.get('/open', (req, res) => {
  const qs = new URLSearchParams(req.query).toString();
  const target = `${req.baseUrl}/ride-requests/open${qs ? `?${qs}` : ''}`;
  res.redirect(307, target);
});

// POST /api/v1/:id/accept  →  POST /api/v1/offers/:id/accept
router.post('/:id/accept', (req, res) => {
  const id = encodeURIComponent(req.params.id);
  res.redirect(307, `${req.baseUrl}/offers/${id}/accept`);
});

// صلاحيات المشرفين (إضافة/تحديث المستخدمين)
router.use('/admin', adminRoutes);

// نقطة فحص عامة
router.get('/', (_, res) => {
  res.json({ ok: true, service: 'InDrive.me API', version: '1.0.0' });
});

export default router;
