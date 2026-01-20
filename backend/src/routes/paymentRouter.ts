import { Router } from 'express';
import { OrderController } from '../controllers/OrderController';
import { authenticateOptional } from '../middleware/auth';

const router = Router();

router.post('/create-intent', authenticateOptional, OrderController.createPaymentIntent);

export default router;
