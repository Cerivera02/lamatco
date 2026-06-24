import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import usersRoutes from '../modules/users/users.routes';
import clientsRoutes from '../modules/clients/clients.routes';
import projectsRoutes from '../modules/projects/projects.routes';
import concreteSamplingsRoutes from '../modules/concrete-samplings/concrete-samplings.routes';
import auditLogsRoutes from '../modules/audit-logs/audit-logs.routes';
import specimensRoutes from '../modules/specimens/specimens.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/clients', clientsRoutes);
router.use('/projects', projectsRoutes);
router.use('/concrete-samplings', concreteSamplingsRoutes);
router.use('/audit-logs', auditLogsRoutes);
router.use('/specimens', specimensRoutes);

export default router;
