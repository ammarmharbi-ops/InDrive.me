// src/routes/index.js
// إبقاء كل شيء كما هو + إضافة تركيب routes.rides.offers

import { Router } from 'express';

// الأساسيات
import authRoutes from './auth.routes.js';
import countryRoutes from './country.routes.js';
import profileRoutes from './profile.routes.js';

// الإضافات (M1-P6)
import rideRoutes from './ride.routes.js';
import offerRoutes from './offer.routes.js';

// 🔹 جديد: ربط مسار عروض الرحلة (Backfill)
import ridesOffersRoutes from './rides.offers.routes.js';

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

// 🔹 Mount جديد: يجعل GET /rides/:id/offers متاحًا
router.use('/rides', ridesOffersRoutes);

// ✅ Aliases مريحة وواضحة
router.use('/ride-requests', rideRoutes);

// تحويلات 307 (كما كانت عندك)
router.post('/', (req, res) => {
  res.redirect(307, `${req.baseUrl}/ride-requests`);
});

router.get('/open', (req, res) => {
  const qs = new URLSearchParams(req.query).toString();
  const target = `${req.baseUrl}/ride-requests/open${qs ? `?${qs}` : ''}`;
  res.redirect(307, target);
});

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
