
import { Router } from 'express';
import { requestOTP, verifyOTP } from '../controllers/auth.controller.js';

const router = Router();

router.post('/otp/request', requestOTP);
router.post('/otp/verify', verifyOTP);

export default router;
