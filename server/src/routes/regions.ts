import { Router } from 'express';
import { listRegions, listRegionsQuerySchema } from '../controllers/catalog.controller';
import { validate } from '../middleware/validate';

const router = Router();

router.get('/', validate({ query: listRegionsQuerySchema }), listRegions);

export default router;
