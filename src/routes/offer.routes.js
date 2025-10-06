import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { createOffer, acceptOffer } from '../controllers/offer.controller.js';

const router = Router();

router.post('/', auth(['driver']), createOffer);
router.post('/:id/accept', auth(['rider']), acceptOffer);

export default router;
