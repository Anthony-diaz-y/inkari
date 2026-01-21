import { Router } from 'express';
import { CouponController } from '../controllers/CouponController';
import { ProductController } from '../controllers/ProductController';

const router = Router();

// RUTA PÚBLICA: Validar cupón
router.post('/coupons/validate', CouponController.validateCoupon);

// RUTAS PÚBLICAS DE PRODUCTOS POPULARES
router.get('/products/popular', ProductController.getPopularProducts);

export default router;
