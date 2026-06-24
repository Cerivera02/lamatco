import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../shared/utils/asyncHandler';
import { authController } from './auth.controller';
import { loginSchema, refreshTokenSchema, changePasswordSchema } from './auth.validation';

const router = Router();

router.post('/login', validate(loginSchema), asyncHandler((req, res) => authController.login(req, res)));

router.post('/refresh', validate(refreshTokenSchema), asyncHandler((req, res) => authController.refresh(req, res)));

router.post('/logout', validate(refreshTokenSchema), asyncHandler((req, res) => authController.logout(req, res)));

router.get('/me', authenticate, asyncHandler((req, res) => authController.me(req, res)));

router.post(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  asyncHandler((req, res) => authController.changePassword(req, res)),
);

export default router;
