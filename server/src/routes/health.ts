import { Router } from 'express';
import { getDbState } from '../config/db';

const router = Router();

router.get('/', (_req, res) => {
  const db = getDbState();
  const statusCode = db === 'connected' ? 200 : 503;

  res.status(statusCode).json({
    status: db === 'connected' ? 'ok' : 'degraded',
    service: 'craft-marketplace-api',
    db,
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

export default router;
