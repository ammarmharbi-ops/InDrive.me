import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { createRideRequest, getOpenRideRequests } from '../controllers/ride.controller.js';

const router = Router();

router.post('/', auth(['rider']), createRideRequest);
router.get('/open', auth(['driver']), getOpenRideRequests);

export default router;
