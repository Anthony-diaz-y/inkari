import { Router } from 'express';
import { param } from 'express-validator';
import { CouponController } from '../controllers/CouponController';
import { ProductController } from '../controllers/ProductController';
import { handleInputErrors } from '../middleware/validation';
import { PublicController } from '../controllers/PublicController';
import { CustomizationController } from '../controllers/CustomizationController';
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

// Obtener producto con opciones de personalización (para cliente)
router.get('/products/:productId/customize', CustomizationController.getProductWithCustomizationOptions);

router.post('/check-email', PublicController.checkEmailExists);

// GET /api/products/:id (detalle de producto)
router.get('/products/:id', param('id').isInt().withMessage('ID inválido'), handleInputErrors, PublicController.getProductById);
// GET /api/products/:id (detalle de producto)
router.get('/products/by-slug/:slug', ProductController.getProductBySlug);

export default router;
