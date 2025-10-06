import { Router } from 'express';
import { listCountries, createCountry } from '../controllers/country.controller.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.get('/', listCountries);
router.post('/', authenticate('admin'), createCountry);

export default router;
