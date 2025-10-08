// src/routes/offer.routes.js
// يحافظ على المسارات الموجودة + لا يغيّر الـ basePath في routes/index.js

import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { createOffer, acceptOffer } from '../controllers/offer.controller.js';

const router = Router();

// إنشاء عرض (سائق فقط)
router.post('/', auth(['driver']), createOffer);

// قبول عرض (راكب فقط)
router.post('/:id/accept', auth(['rider']), acceptOffer);

export default router;
