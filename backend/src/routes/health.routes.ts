import { Router, Request, Response } from 'express';
import { pool } from '../config/database';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Lamatco API',
    version: '1.0.0',
  });
});

router.get('/health', async (_req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');
    res.json({ success: true, status: 'healthy', database: 'connected' });
  } catch {
    res.status(503).json({ success: false, status: 'unhealthy', database: 'disconnected' });
  }
});

export default router;
