import { Router } from 'express';
import { authenticate, authorize, ensurePasswordChanged } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../shared/utils/asyncHandler';
import { UserRole } from '../../shared/types';
import { auditLogsController } from './audit-logs.controller';
import { auditLogIdParamSchema, auditLogsListQuerySchema } from './audit-logs.validation';

const router = Router();

router.use(authenticate);
router.use((req, res, next) => {
  void ensurePasswordChanged(req, res, next);
});
router.use(authorize(UserRole.ADMINISTRADOR));

router.get(
  '/',
  validate(auditLogsListQuerySchema, 'query'),
  asyncHandler((req, res) => auditLogsController.getAll(req, res)),
);

router.get(
  '/:id',
  validate(auditLogIdParamSchema, 'params'),
  asyncHandler((req, res) => auditLogsController.getById(req, res)),
);

export default router;
