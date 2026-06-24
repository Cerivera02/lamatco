import { Router } from 'express';
import { authenticate, authorize, authorizeTechnicianSpecialty, ensurePasswordChanged } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../shared/utils/asyncHandler';
import { TechnicianSpecialty, UserRole } from '../../shared/types';
import { concreteSamplingsController } from './concrete-samplings.controller';
import {
  concreteSamplingIdParamSchema,
  attachmentParamsSchema,
  concreteSamplingsListQuerySchema,
  createConcreteSamplingSchema,
  nextCodeQuerySchema,
  pendingReportsQuerySchema,
  reportParamsSchema,
  updateCompressionReportSchema,
  updateConcreteSamplingSchema,
} from './concrete-samplings.validation';
import { slumpPhotosUpload, handleMulterError } from './concrete-samplings.upload';
import { MAX_SLUMP_PHOTOS } from './concrete-samplings.storage';

const router = Router();
const allowedRoles = [UserRole.ADMINISTRADOR, UserRole.TECNICO];

router.use(authenticate);
router.use((req, res, next) => {
  void ensurePasswordChanged(req, res, next);
});
router.use(authorize(...allowedRoles));

router.get(
  '/active-projects',
  authorizeTechnicianSpecialty(TechnicianSpecialty.CAMPO),
  asyncHandler((req, res) => concreteSamplingsController.getActiveProjects(req, res)),
);

router.get(
  '/next-code',
  authorizeTechnicianSpecialty(TechnicianSpecialty.CAMPO),
  validate(nextCodeQuerySchema, 'query'),
  asyncHandler((req, res) => concreteSamplingsController.getNextCode(req, res)),
);

router.get(
  '/pending',
  validate(pendingReportsQuerySchema, 'query'),
  asyncHandler((req, res) => concreteSamplingsController.getPendingReports(req, res)),
);

router.get(
  '/',
  validate(concreteSamplingsListQuerySchema, 'query'),
  asyncHandler((req, res) => concreteSamplingsController.getAll(req, res)),
);

router.get(
  '/:id/report',
  validate(concreteSamplingIdParamSchema, 'params'),
  asyncHandler((req, res) => concreteSamplingsController.getReport(req, res)),
);

router.get(
  '/:id',
  validate(concreteSamplingIdParamSchema, 'params'),
  asyncHandler((req, res) => concreteSamplingsController.getById(req, res)),
);

router.get(
  '/:id/attachments/:attachmentId/file',
  validate(attachmentParamsSchema, 'params'),
  asyncHandler((req, res) => concreteSamplingsController.getAttachmentFile(req, res)),
);

router.post(
  '/',
  authorizeTechnicianSpecialty(TechnicianSpecialty.CAMPO),
  validate(createConcreteSamplingSchema),
  asyncHandler((req, res) => concreteSamplingsController.create(req, res)),
);

router.post(
  '/:id/slump-photos',
  authorizeTechnicianSpecialty(TechnicianSpecialty.CAMPO),
  validate(concreteSamplingIdParamSchema, 'params'),
  (req, res, next) => {
    slumpPhotosUpload.array('photos', MAX_SLUMP_PHOTOS)(req, res, (error) => {
      if (error) {
        next(handleMulterError(error));
        return;
      }
      next();
    });
  },
  asyncHandler((req, res) => concreteSamplingsController.uploadSlumpPhotos(req, res)),
);

router.patch(
  '/:id',
  authorizeTechnicianSpecialty(TechnicianSpecialty.CAMPO),
  validate(concreteSamplingIdParamSchema, 'params'),
  validate(updateConcreteSamplingSchema),
  asyncHandler((req, res) => concreteSamplingsController.update(req, res)),
);

router.patch(
  '/:samplingId/reports/:reportId',
  authorizeTechnicianSpecialty(TechnicianSpecialty.LABORATORIO),
  validate(reportParamsSchema, 'params'),
  validate(updateCompressionReportSchema),
  asyncHandler((req, res) => concreteSamplingsController.completeReport(req, res)),
);

router.delete(
  '/:id',
  authorizeTechnicianSpecialty(TechnicianSpecialty.CAMPO),
  validate(concreteSamplingIdParamSchema, 'params'),
  asyncHandler((req, res) => concreteSamplingsController.softDelete(req, res)),
);

export default router;
