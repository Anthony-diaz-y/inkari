import { Router } from 'express';
import { param } from 'express-validator';
import { CouponController } from '../controllers/CouponController';
import { ProductController } from '../controllers/ProductController';
import { handleInputErrors } from '../middleware/validation';
import { PublicController } from '../controllers/PublicController';
const router = Router();

// RUTA PÚBLICA: Validar cupón
router.post('/coupons/validate', CouponController.validateCoupon);

// RUTAS PÚBLICAS DE PRODUCTOS POPULARES
router.get('/products/popular', ProductController.getPopularProducts);

// GET /api/products (todos los productos activos)
router.get('/products', PublicController.getAllProducts);

// GET /api/products/popular (productos populares)
router.get('/products/popular', PublicController.getPopularProducts);

//GET /api/categories (todas las categorías activas)
router.get('/categories', PublicController.getAllCategories);

// GET /api/products/:id (detalle de producto)
router.get(
  '/products/:id',
  param('id').isInt().withMessage('ID inválido'),
  handleInputErrors,
  PublicController.getProductById
);

export default router;
