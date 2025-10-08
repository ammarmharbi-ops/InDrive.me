// src/routes/rides.offers.routes.js
// يضيف REST: GET /api/v1/rides/:id/offers?status=pending
// مدمج عبر routes/index.js تحت base '/rides' أو مباشرة (انظر الملف التالي)

import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { listRideOffers } from '../controllers/offer.controller.js';

const router = Router();

// في حال تم تركيبه أسفل '/rides' ستكون النتيجة: /rides/:id/offers
router.get('/:id/offers', auth(['rider', 'admin']), listRideOffers);

export default router;
