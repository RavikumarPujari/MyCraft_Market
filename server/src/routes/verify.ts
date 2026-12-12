import { Router } from 'express';
import {
  getPassportQrCode,
  verifyCodeParamSchema,
  verifyPassportByCode,
  verifyQuerySchema,
} from '../controllers/verify.controller';
import { validate } from '../middleware/validate';

const router = Router();

router.get(
  '/:code',
  validate({ params: verifyCodeParamSchema, query: verifyQuerySchema }),
  verifyPassportByCode,
);
router.get('/:code/qr', validate({ params: verifyCodeParamSchema }), getPassportQrCode);

export default router;
