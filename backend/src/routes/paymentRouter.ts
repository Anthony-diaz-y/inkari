import { Router } from 'express';
import { OrderController } from '../controllers/OrderController';
import { authenticateOptional } from '../middleware/auth';

const router = Router();

router.post('/create-intent', authenticateOptional, OrderController.createPaymentIntent);
router.post('/refund/:orderId', authenticateOptional, OrderController.refundOrder);

export default router;
