import { Router } from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import {
  signup,
  login,
  verifyEmail,
  resendVerification,
  getMe,
} from '../controllers/authController';

const router = Router();

router.post(
  '/signup',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters'),
  ],
  validate,
  signup
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  validate,
  login
);

router.get('/verify-email', verifyEmail);

router.post(
  '/resend-verification',
  [body('email').isEmail().normalizeEmail()],
  validate,
  resendVerification
);

router.get('/me', authenticate, getMe);

export default router;
