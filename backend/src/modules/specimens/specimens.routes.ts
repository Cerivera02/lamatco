import { Router } from 'express';
import { authenticate, authorize, ensurePasswordChanged } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../shared/utils/asyncHandler';
import { UserRole } from '../../shared/types';
import { specimensController } from './specimens.controller';
import {
  createSpecimenSchema,
  specimenIdParamSchema,
  specimensListQuerySchema,
  updateSpecimenSchema,
} from './specimens.validation';

const router = Router();
const readerRoles = [UserRole.ADMINISTRADOR, UserRole.TECNICO];

router.use(authenticate);
router.use((req, res, next) => {
  void ensurePasswordChanged(req, res, next);
});

router.get(
  '/active',
  authorize(...readerRoles),
  asyncHandler((req, res) => specimensController.getActive(req, res)),
);

router.use(authorize(UserRole.ADMINISTRADOR));

router.get(
  '/',
  validate(specimensListQuerySchema, 'query'),
  asyncHandler((req, res) => specimensController.getAll(req, res)),
);

router.get(
  '/:id',
  validate(specimenIdParamSchema, 'params'),
  asyncHandler((req, res) => specimensController.getById(req, res)),
);

router.post(
  '/',
  validate(createSpecimenSchema),
  asyncHandler((req, res) => specimensController.create(req, res)),
);

router.patch(
  '/:id',
  validate(specimenIdParamSchema, 'params'),
  validate(updateSpecimenSchema),
  asyncHandler((req, res) => specimensController.update(req, res)),
);

router.delete(
  '/:id',
  validate(specimenIdParamSchema, 'params'),
  asyncHandler((req, res) => specimensController.delete(req, res)),
);

export default router;
