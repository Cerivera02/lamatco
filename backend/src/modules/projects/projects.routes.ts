import { Router } from 'express';
import { authenticate, authorize, ensurePasswordChanged } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../shared/utils/asyncHandler';
import { UserRole } from '../../shared/types';
import { paginationQuerySchema } from '../../shared/validation/pagination';
import { projectsController } from './projects.controller';
import {
  createProjectSchema,
  projectIdParamSchema,
  updateProjectSchema,
} from './projects.validation';

const router = Router();

router.use(authenticate);
router.use((req, res, next) => {
  void ensurePasswordChanged(req, res, next);
});
router.use(authorize(UserRole.ADMINISTRADOR));

router.get('/active-clients', asyncHandler((req, res) => projectsController.getActiveClients(req, res)));

router.get(
  '/',
  validate(paginationQuerySchema, 'query'),
  asyncHandler((req, res) => projectsController.getAll(req, res)),
);

router.get(
  '/:id',
  validate(projectIdParamSchema, 'params'),
  asyncHandler((req, res) => projectsController.getById(req, res)),
);

router.post(
  '/',
  validate(createProjectSchema),
  asyncHandler((req, res) => projectsController.create(req, res)),
);

router.patch(
  '/:id',
  validate(projectIdParamSchema, 'params'),
  validate(updateProjectSchema),
  asyncHandler((req, res) => projectsController.update(req, res)),
);

export default router;
