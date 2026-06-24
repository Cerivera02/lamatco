import { Router } from 'express';
import { authenticate, authorize, ensurePasswordChanged } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../shared/utils/asyncHandler';
import { UserRole } from '../../shared/types';
import { usersController } from './users.controller';
import {
  createUserSchema,
  resetUserPasswordSchema,
  updateUserSchema,
  userIdParamSchema,
  usersListQuerySchema,
} from './users.validation';

const router = Router();

router.use(authenticate);
router.use((req, res, next) => {
  void ensurePasswordChanged(req, res, next);
});
router.use(authorize(UserRole.ADMINISTRADOR));

router.get(
  '/',
  validate(usersListQuerySchema, 'query'),
  asyncHandler((req, res) => usersController.getAll(req, res)),
);

router.get(
  '/:id',
  validate(userIdParamSchema, 'params'),
  asyncHandler((req, res) => usersController.getById(req, res)),
);

router.post(
  '/',
  validate(createUserSchema),
  asyncHandler((req, res) => usersController.create(req, res)),
);

router.patch(
  '/:id',
  validate(userIdParamSchema, 'params'),
  validate(updateUserSchema),
  asyncHandler((req, res) => usersController.update(req, res)),
);

router.patch(
  '/:id/reset-password',
  validate(userIdParamSchema, 'params'),
  validate(resetUserPasswordSchema),
  asyncHandler((req, res) => usersController.resetPassword(req, res)),
);

export default router;
