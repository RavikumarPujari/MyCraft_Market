import { Router } from 'express';
import { listCrafts, listCraftsQuerySchema } from '../controllers/catalog.controller';
import { validate } from '../middleware/validate';

const router = Router();

router.get('/', validate({ query: listCraftsQuerySchema }), listCrafts);

export default router;
