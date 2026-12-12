import { Router } from 'express';
import {
  approveArtisan,
  approveProduct,
  listPendingArtisans,
  objectIdParamSchema,
  rejectArtisan,
  rejectArtisanBodySchema,
} from '../controllers/admin.controller';
import { requireAuth, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/artisans/pending', listPendingArtisans);
router.post('/artisans/:id/approve', validate({ params: objectIdParamSchema }), approveArtisan);
router.post(
  '/artisans/:id/reject',
  validate({ params: objectIdParamSchema, body: rejectArtisanBodySchema }),
  rejectArtisan,
);
router.post('/products/:id/approve', validate({ params: objectIdParamSchema }), approveProduct);

export default router;
