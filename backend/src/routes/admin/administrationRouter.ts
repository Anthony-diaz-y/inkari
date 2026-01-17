import { Router } from 'express';
import AdminController from '../../controllers/AdminDashboardController';
import { authorizeAdmin } from '../../middleware/admin';

const router = Router();

router.use(authorizeAdmin);

router.get('/stats', AdminController.getDashboardStats);
router.get('/activity', AdminController.getRecentActivity);
router.get('/reports/sales-pdf', AdminController.exportOrdersPDF);
router.get('/orders/:id', AdminController.getOrderById);
router.patch('/orders/:id/status', AdminController.updateOrderStatus);

export default router;
