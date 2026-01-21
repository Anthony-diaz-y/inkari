import { Router } from 'express';
import { OrderController } from '../controllers/OrderController';
import { authenticate, authenticateOptional } from '../middleware/auth';
import { ClientController } from '../controllers/ClientController';

const router = Router();

router.post('/create-intent', authenticateOptional, OrderController.createPaymentIntent);

router.post('/create-prime-intent', authenticate, ClientController.createPrimeIntent);
export default router;
