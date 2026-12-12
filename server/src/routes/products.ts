import { Router } from 'express';
import {
  getProductBySlug,
  listProducts,
  listProductsQuerySchema,
  productDetailQuerySchema,
  slugParamSchema,
} from '../controllers/catalog.controller';
import { validate } from '../middleware/validate';

const router = Router();

router.get('/', validate({ query: listProductsQuerySchema }), listProducts);
router.get(
  '/:slug',
  validate({ params: slugParamSchema, query: productDetailQuerySchema }),
  getProductBySlug,
);

export default router;
