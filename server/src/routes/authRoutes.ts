import { Router } from 'express';
import { login, logout, loginValidation } from '../controllers/authController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.post('/login', loginValidation, login);
router.post('/logout', authMiddleware, logout);

export default router;
