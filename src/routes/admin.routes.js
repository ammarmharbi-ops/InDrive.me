// src/routes/admin.routes.js
import { Router } from 'express';
import auth from '../middlewares/auth.js';
import {
  listUsers,
  createUser,
  updateUser,
  deleteUser
} from '../controllers/admin.controller.js';

const router = Router();

// كل العمليات محمية بالأدمن فقط
router.get('/users', auth('admin'), listUsers);
router.post('/users', auth('admin'), createUser);
router.put('/users/:id', auth('admin'), updateUser);
router.delete('/users/:id', auth('admin'), deleteUser);

export default router;
