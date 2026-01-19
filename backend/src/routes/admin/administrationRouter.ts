import { Router } from 'express';
import AdminController from '../../controllers/AdminController';
import { authorizeAdmin } from '../../middleware/admin';
import { CouponController } from '../../controllers/CouponController';
import { authenticate } from '../../middleware/auth';

const router = Router();
router.use((req, res, next) => {
	console.log(`ENTRANDO A RUTAS ADMIN DASHBOARD: ${req.method} ${req.url}`);
	next();
});
router.use(authenticate);
// router.use(authorizeAdmin);

/**
 * DASHBOARD & ANALYTICS
 */
router.get('/stats', AdminController.getDashboardStats);
router.get('/activity', AdminController.getRecentActivity);
router.get('/reports/sales-pdf', AdminController.exportOrdersPDF);

/**
 * GESTIÓN DE ÓRDENES
 */
router.get('/orders/:id', AdminController.getOrderById);
router.patch('/orders/:id/status', AdminController.updateOrderStatus);

/**
 * GESTIÓN DE CUPONES
 */
router.get('/coupons', CouponController.getAllCoupons);
router.post('/coupons', CouponController.createCoupon);
router.patch('/coupons/:id/toggle', CouponController.toggleCouponStatus);
router.delete('/coupons/:id', CouponController.deleteCoupon);

/**
 * INTELIGENCIA ARTIFICIAL (GEMINI)
 */
router.get('/ai-suggestions', AdminController.getAISuggestions);
router.post('/ai-suggestions/refresh', AdminController.refreshAISuggestions);

export default router;
