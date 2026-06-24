import { Router } from 'express';
import { authenticate, authorize, ensurePasswordChanged } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../shared/utils/asyncHandler';
import { UserRole } from '../../shared/types';
import { paginationQuerySchema } from '../../shared/validation/pagination';
import { clientsController } from './clients.controller';
import { clientIdParamSchema, createClientSchema, updateClientSchema } from './clients.validation';

const router = Router();

router.use(authenticate);
router.use((req, res, next) => {
  void ensurePasswordChanged(req, res, next);
});
router.use(authorize(UserRole.ADMINISTRADOR));

router.get(
  '/',
  validate(paginationQuerySchema, 'query'),
  asyncHandler((req, res) => clientsController.getAll(req, res)),
);

router.get(
  '/:id',
  validate(clientIdParamSchema, 'params'),
  asyncHandler((req, res) => clientsController.getById(req, res)),
);

router.post(
  '/',
  validate(createClientSchema),
  asyncHandler((req, res) => clientsController.create(req, res)),
);

router.patch(
  '/:id',
  validate(clientIdParamSchema, 'params'),
  validate(updateClientSchema),
  asyncHandler((req, res) => clientsController.update(req, res)),
);

export default router;
