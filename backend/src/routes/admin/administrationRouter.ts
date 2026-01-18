import { Router } from 'express';
import AdminController from '../../controllers/AdminDashboardController';
import { authorizeAdmin } from '../../middleware/admin';
import { CouponController } from '../../controllers/CouponController';

const router = Router();

router.use(authorizeAdmin);

router.get('/stats', AdminController.getDashboardStats);
router.get('/activity', AdminController.getRecentActivity);
router.get('/reports/sales-pdf', AdminController.exportOrdersPDF);
router.get('/orders/:id', AdminController.getOrderById);
router.patch('/orders/:id/status', AdminController.updateOrderStatus);
router.post('/coupons', CouponController.createCoupon);
router.get('/coupons', CouponController.getAllCoupons);
router.delete('/coupons/:id', CouponController.deleteCoupon);
router.get('/ai-suggestions', AdminController.getAISuggestions);
router.post('/ai-suggestions/refresh', AdminController.refreshAISuggestions);

export default router;
