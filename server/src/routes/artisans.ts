import { Router } from 'express';
import {
  artisanDetailQuerySchema,
  getArtisanBySlug,
  listArtisans,
  listArtisansQuerySchema,
  slugParamSchema,
} from '../controllers/catalog.controller';
import { validate } from '../middleware/validate';

const router = Router();

router.get('/', validate({ query: listArtisansQuerySchema }), listArtisans);
router.get(
  '/:slug',
  validate({ params: slugParamSchema, query: artisanDetailQuerySchema }),
  getArtisanBySlug,
);

export default router;
