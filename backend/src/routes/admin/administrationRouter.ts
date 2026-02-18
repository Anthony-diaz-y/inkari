import { Router } from 'express';
import AdminController from '../../controllers/AdminController';
import { CouponController } from '../../controllers/CouponController';
import { authorizeAdmin } from '../../middleware/admin';
import { OrderController } from '../../controllers/OrderController';

const router = Router();
router.use(authorizeAdmin);

/**
 * DASHBOARD & ANALYTICS
 */
router.get('/stats', AdminController.getDashboardStats);
router.get('/activity', AdminController.getRecentActivity);
router.get('/reports/sales-pdf', AdminController.exportOrdersPDF);
router.get('/reports/products-pdf', AdminController.exportProductsPDF);

/**
 * GESTIÓN DE ÓRDENES
 */
router.get('/orders', OrderController.getAllOrdersAdmin);
router.get('/orders/:id', AdminController.getOrderById);
router.patch('/orders/:id/status', AdminController.updateOrderStatus);
router.post('/orders/:orderId/refund', OrderController.refundOrder);
router.post('/orders/:orderId/restock', OrderController.restockOrder);
/**
 * GESTIÓN DE CUPONES
 */
router.get('/coupons', CouponController.getAllCoupons);
router.post('/coupons', CouponController.createCoupon);
router.patch('/coupons/:id/toggle', CouponController.toggleCouponStatus);
router.delete('/coupons/:id', CouponController.deleteCoupon);
router.put('/coupons/:id', CouponController.updateCoupon);

/**
 * INTELIGENCIA ARTIFICIAL (GEMINI)
 */
router.get('/ai-suggestions', AdminController.getAISuggestions);
router.post('/ai-suggestions/refresh', AdminController.refreshAISuggestions);

export default router;
